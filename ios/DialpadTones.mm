#import "DialpadTones.h"

#import <AVFoundation/AVFoundation.h>
#import <UIKit/UIKit.h>

#include <memory>

#include "ToneSynth.h"

using dialpadtones::ToneSynth;

static const double kSampleRate = 44100;
static const double kIdleSeconds = 2;

@implementation DialpadTones {
  // Everything below is only used on _queue.
  dispatch_queue_t _queue;
  AVAudioEngine *_engine;
  std::shared_ptr<ToneSynth> _synth;
  NSUInteger _toneId;
}

- (instancetype)init
{
  if (self = [super init]) {
    _queue = dispatch_queue_create("com.dialpadtones", DISPATCH_QUEUE_SERIAL);
    // The key release may never arrive once the app is in the background.
    [[NSNotificationCenter defaultCenter] addObserver:self
                                             selector:@selector(appWillResignActive)
                                                 name:UIApplicationWillResignActiveNotification
                                               object:nil];
  }
  return self;
}

- (void)dealloc
{
  [[NSNotificationCenter defaultCenter] removeObserver:self];
  [_engine stop];
}

- (dispatch_queue_t)methodQueue
{
  return _queue;
}

- (void)appWillResignActive
{
  dispatch_async(_queue, ^{
    [self stopTone];
  });
}

- (void)startTone:(NSString *)key durationMs:(double)durationMs volume:(double)volume
{
  static NSDictionary<NSString *, NSArray<NSNumber *> *> *frequencies;
  static dispatch_once_t once;
  dispatch_once(&once, ^{
    frequencies = @{
      @"1" : @[ @697, @1209 ],
      @"2" : @[ @697, @1336 ],
      @"3" : @[ @697, @1477 ],
      @"4" : @[ @770, @1209 ],
      @"5" : @[ @770, @1336 ],
      @"6" : @[ @770, @1477 ],
      @"7" : @[ @852, @1209 ],
      @"8" : @[ @852, @1336 ],
      @"9" : @[ @852, @1477 ],
      @"*" : @[ @941, @1209 ],
      @"0" : @[ @941, @1336 ],
      @"#" : @[ @941, @1477 ],
    };
  });

  NSArray<NSNumber *> *pair = frequencies[key];
  if (pair == nil || ![self startEngine]) {
    return;
  }

  _toneId++;
  _synth->start(pair[0].doubleValue, pair[1].doubleValue, durationMs, volume);
  if (durationMs >= 0) {
    [self stopEngineWhenIdleAfter:durationMs / 1000];
  }
}

- (void)stopTone
{
  if (_synth == nullptr) {
    return;
  }
  _toneId++;
  _synth->stop();
  [self stopEngineWhenIdleAfter:0];
}

- (BOOL)startEngine
{
  if (_engine == nil) {
    _synth = std::make_shared<ToneSynth>(kSampleRate);
    std::shared_ptr<ToneSynth> synth = _synth;

    AVAudioFormat *format = [[AVAudioFormat alloc] initStandardFormatWithSampleRate:kSampleRate
                                                                          channels:1];
    AVAudioSourceNode *source = [[AVAudioSourceNode alloc]
        initWithFormat:format
           renderBlock:^OSStatus(BOOL *isSilence,
                                 const AudioTimeStamp *timestamp,
                                 AVAudioFrameCount frameCount,
                                 AudioBufferList *output) {
             synth->render(static_cast<float *>(output->mBuffers[0].mData), frameCount);
             return noErr;
           }];

    _engine = [AVAudioEngine new];
    [_engine attachNode:source];
    [_engine connect:source to:_engine.mainMixerNode format:format];
  }

  // iOS stops the engine by itself, for example when headphones are plugged in
  // or a call comes in, so check it every time.
  if (_engine.isRunning) {
    return YES;
  }

  // Ambient follows the silent switch and mixes with other audio, like the
  // dialer. If the app has chosen its own category, leave it alone.
  AVAudioSession *session = [AVAudioSession sharedInstance];
  if ([session.category isEqualToString:AVAudioSessionCategorySoloAmbient]) {
    [session setCategory:AVAudioSessionCategoryAmbient error:nil];
  }

  NSError *error = nil;
  if (![_engine startAndReturnError:&error]) {
    NSLog(@"[DialpadTones] Could not start audio: %@", error);
    return NO;
  }
  return YES;
}

/// Keeps the engine warm between key presses, then stops it to save battery.
- (void)stopEngineWhenIdleAfter:(NSTimeInterval)seconds
{
  NSUInteger toneId = _toneId;
  __weak DialpadTones *weakSelf = self;
  dispatch_after(
      dispatch_time(DISPATCH_TIME_NOW, (int64_t)((seconds + kIdleSeconds) * NSEC_PER_SEC)), _queue, ^{
        DialpadTones *strongSelf = weakSelf;
        if (strongSelf != nil && strongSelf->_toneId == toneId) {
          [strongSelf->_engine stop];
        }
      });
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeDialpadTonesSpecJSI>(params);
}

+ (NSString *)moduleName
{
  return @"DialpadTones";
}

@end
