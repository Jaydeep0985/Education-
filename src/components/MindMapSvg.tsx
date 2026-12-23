import { NotePage } from '../types/history';

interface MindMapSvgProps {
  page: NotePage;
}

export default function MindMapSvg({ page }: MindMapSvgProps) {
  const branches = page.mindMap.branches.slice(0, 6);
  const cx = 460;
  const cy = 155;

  const coords: Array<[number, number, 'left' | 'right']> = [
    [145, 48, 'left'],
    [145, 155, 'left'],
    [145, 262, 'left'],
    [775, 48, 'right'],
    [775, 155, 'right'],
    [775, 262, 'right'],
  ];

  return (
    <div className="w-full overflow-x-auto royal-scrollbar">
      <svg
        viewBox="0 0 920 310"
        className="w-full min-w-[640px] h-auto"
        role="img"
        aria-label={`${page.titleGu} માઇન્ડ મેપ`}
      >
        <defs>
          <linearGradient id="mmGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8DF95" />
            <stop offset="100%" stopColor="#B8891B" />
          </linearGradient>
        </defs>

        {branches.map((_, idx) => {
          const [bx, by] = coords[idx];
          const midX = (cx + bx) / 2;
          return (
            <path
              key={`link-${idx}`}
              d={`M ${cx} ${cy} C ${midX} ${cy}, ${midX} ${by}, ${bx} ${by}`}
              fill="none"
              stroke="rgba(232,197,90,0.48)"
              strokeWidth="1.8"
            />
          );
        })}

        {branches.map((b, idx) => {
          const [bx, by, side] = coords[idx];
          const rectX = side === 'left' ? 12 : 648;
          const label = b.label;
          const detail = (b.children[0] ?? '').slice(0, 32);
          return (
            <g key={`node-${idx}`}>
              <rect
                x={rectX}
                y={by - 32}
                width={260}
                height={64}
                rx={10}
                fill="#0D1E40"
                stroke="rgba(212,175,55,0.48)"
                strokeWidth="1.2"
              />
              <text
                x={rectX + 14}
                y={by - 7}
                fill="#F8DF95"
                fontSize="13"
                fontWeight="700"
              >
                {label}
              </text>
              <text
                x={rectX + 14}
                y={by + 16}
                fill="#E6DCCA"
                fontSize="12"
              >
                {detail.length >= 32 ? `${detail}…` : detail}
              </text>
              <circle
                cx={bx}
                cy={by}
                r={3.5}
                fill="#F8DF95"
              />
            </g>
          );
        })}

        <rect
          x={cx - 122}
          y={cy - 34}
          width={244}
          height={68}
          rx={34}
          fill="url(#mmGold)"
        />
        <text
          x={cx}
          y={cy + 6}
          textAnchor="middle"
          fill="#060E20"
          fontSize="15"
          fontWeight="700"
        >
          {page.titleGu.length > 22 ? `${page.titleGu.slice(0, 22)}…` : page.titleGu}
        </text>
      </svg>
    </div>
  );
}
