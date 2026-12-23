// The images in ../native/icons are made from the same shapes.
type IconProps = { size: number; color: string };

export function DeleteIcon({
  size,
  color,
  backgroundColor,
}: IconProps & { backgroundColor: string }) {
  return (
    <svg
      width={size}
      height={size * 0.75}
      viewBox="0 0 32 24"
      aria-hidden="true"
    >
      <path
        fill={backgroundColor}
        d="M12 0H27A5 5 0 0 1 32 5V19A5 5 0 0 1 27 24H12A5 5 0 0 1 8.4 22.5L.7 13.7A2.5 2.5 0 0 1 .7 10.3L8.4 1.5A5 5 0 0 1 12 0Z"
      />
      <path
        d="M15 7.5L24 16.5M24 7.5L15 16.5"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
