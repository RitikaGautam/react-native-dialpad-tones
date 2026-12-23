#pragma once

#include <cmath>
#include <cstdint>
#include <mutex>

namespace dialpadtones {

/// Generates two sine waves at once. Plain C++, with no Apple APIs.
///
/// `start` and `stop` may be called from any thread. `render` runs on the audio
/// thread, so it never waits: if a command is being written, it is picked up by
/// the next call a few milliseconds later.
class ToneSynth {
 public:
  explicit ToneSynth(double sampleRate) : sampleRate_(sampleRate) {}

  /// A negative duration plays until `stop`.
  void start(double lowHz, double highHz, double durationMs, double volume) {
    std::lock_guard<std::mutex> lock(mutex_);
    pending_.lowStep = kTwoPi * lowHz / sampleRate_;
    pending_.highStep = kTwoPi * highHz / sampleRate_;
    pending_.level = volume * kPeakGain;
    pending_.frames =
        durationMs < 0 ? -1 : static_cast<int64_t>(durationMs * sampleRate_ / 1000);
    changed_ = true;
  }

  void stop() {
    std::lock_guard<std::mutex> lock(mutex_);
    pending_.frames = 0;
    changed_ = true;
  }

  void render(float *out, uint32_t frameCount) {
    if (mutex_.try_lock()) {
      if (changed_) {
        active_ = pending_;
        changed_ = false;
      }
      mutex_.unlock();
    }

    // Moving the gain gradually avoids clicks.
    const double gainStep = kPeakGain / (kFadeSeconds * sampleRate_);
    for (uint32_t i = 0; i < frameCount; i++) {
      const double target = active_.frames == 0 ? 0 : active_.level;
      if (gain_ < target) {
        gain_ = std::fmin(target, gain_ + gainStep);
      } else if (gain_ > target) {
        gain_ = std::fmax(target, gain_ - gainStep);
      }

      out[i] = static_cast<float>(gain_ * (std::sin(lowPhase_) + std::sin(highPhase_)));

      lowPhase_ = std::fmod(lowPhase_ + active_.lowStep, kTwoPi);
      highPhase_ = std::fmod(highPhase_ + active_.highStep, kTwoPi);
      if (active_.frames > 0) {
        active_.frames--;
      }
    }
  }

 private:
  struct Command {
    double lowStep = 0;
    double highStep = 0;
    double level = 0;
    int64_t frames = 0;
  };

  static constexpr double kTwoPi = 6.283185307179586;
  static constexpr double kPeakGain = 0.3;
  static constexpr double kFadeSeconds = 0.005;

  const double sampleRate_;

  std::mutex mutex_;
  Command pending_;
  bool changed_ = false;

  // Only used by `render`.
  Command active_;
  double gain_ = 0;
  double lowPhase_ = 0;
  double highPhase_ = 0;
};

}  // namespace dialpadtones
