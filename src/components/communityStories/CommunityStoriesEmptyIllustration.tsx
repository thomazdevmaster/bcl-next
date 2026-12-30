/**
 * Ilustração do estado vazio de Relatos da comunidade — tom melancólico, acolhedor.
 */
export function CommunityStoriesEmptyIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 188"
      className={`mx-auto h-[8.25rem] w-[8.25rem] sm:h-[9rem] sm:w-[9rem] ${className}`.trim()}
      aria-hidden
    >
      <defs>
        <linearGradient
          id="bcl-empty-tear"
          x1="118"
          y1="58"
          x2="118"
          y2="88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="var(--color-brand-strong)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--color-brand)" stopOpacity={0.65} />
        </linearGradient>
        <radialGradient
          id="bcl-empty-glow"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(88 100) scale(72)"
        >
          <stop
            offset="0%"
            stopColor="var(--color-brand)"
            stopOpacity={0.28}
          />
          <stop
            offset="100%"
            stopColor="var(--color-brand)"
            stopOpacity={0}
          />
        </radialGradient>
      </defs>

      {/* halo — separa o personagem do fundo do card */}
      <ellipse cx={88} cy={98} rx={70} ry={62} fill="url(#bcl-empty-glow)" />

      {/* sombra no chão */}
      <ellipse
        cx={100}
        cy={172}
        rx={58}
        ry={9}
        className="fill-[color-mix(in_srgb,var(--foreground)_22%,transparent)]"
      />

      {/* balõezinhos vazios (atrás do personagem) */}
      <g>
        <path
          d="M28 44c-10 0-18 8-18 18 0 10 8 18 18 18h3l6 8 6-8h3c10 0 18-8 18-18s-8-18-18-18H28z"
          className="fill-[color-mix(in_srgb,var(--color-brand)_12%,var(--card))] stroke-[color-mix(in_srgb,var(--color-brand)_45%,var(--border))]"
          strokeWidth={1.75}
          opacity={0.92}
        />
        <ellipse cx={35} cy={59} rx={2.4} ry={2.4} className="fill-[var(--foreground)]" opacity={0.55} />
        <ellipse cx={43} cy={59} rx={2.4} ry={2.4} className="fill-[var(--foreground)]" opacity={0.55} />
        <ellipse cx={51} cy={59} rx={2.4} ry={2.4} className="fill-[var(--foreground)]" opacity={0.55} />
      </g>
      <g opacity={0.78}>
        <path
          d="M158 28c-7 0-13 6-13 13 0 7 6 13 13 13h2l4 6 4-6h2c7 0 13-6 13-13s-6-13-13-13h-18z"
          className="fill-[color-mix(in_srgb,var(--color-brand)_10%,var(--card))] stroke-[color-mix(in_srgb,var(--color-brand)_40%,var(--border))]"
          strokeWidth={1.75}
        />
        <ellipse cx={164} cy={40} rx={1.8} ry={1.8} className="fill-[var(--foreground)]" opacity={0.5} />
        <ellipse cx={170} cy={40} rx={1.8} ry={1.8} className="fill-[var(--foreground)]" opacity={0.5} />
        <ellipse cx={176} cy={40} rx={1.8} ry={1.8} className="fill-[var(--foreground)]" opacity={0.5} />
      </g>

      {/* pergaminho vazio */}
      <g>
        <path
          d="M128 118c8-2 18 4 20 14 2 12-6 24-18 26l-6 22c-1 4-7 4-8 0l-6-22c-12-2-20-14-18-26 2-10 12-16 20-14 2-6 8-10 14-10s12 4 14 10z"
          className="fill-[var(--popover)] stroke-[color-mix(in_srgb,var(--foreground)_35%,var(--border))]"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path
          d="M138 132h22M138 142h16M138 152h19"
          className="stroke-[var(--muted)]"
          strokeWidth={2.25}
          strokeLinecap="round"
          opacity={0.85}
        />
      </g>

      {/* corpo */}
      <ellipse
        cx={88}
        cy={126}
        rx={34}
        ry={30}
        className="fill-[color-mix(in_srgb,var(--color-brand)_32%,var(--card))] stroke-[color-mix(in_srgb,var(--color-brand)_55%,var(--foreground))]"
        strokeWidth={2}
      />
      <path
        d="M54 118c6 18 22 28 34 28s28-10 34-28c-8 14-22 22-34 22s-26-8-34-22z"
        className="fill-[color-mix(in_srgb,var(--color-brand)_26%,var(--card))]"
      />

      {/* cabeça */}
      <circle
        cx={88}
        cy={72}
        r={36}
        className="fill-[color-mix(in_srgb,var(--color-brand)_38%,var(--popover))] stroke-[color-mix(in_srgb,var(--color-brand-strong)_70%,var(--foreground))]"
        strokeWidth={2.25}
      />

      {/* blush */}
      <ellipse
        cx={62}
        cy={80}
        rx={10}
        ry={6}
        className="fill-[#e87878]"
        opacity={0.62}
      />
      <ellipse
        cx={114}
        cy={80}
        rx={10}
        ry={6}
        className="fill-[#e87878]"
        opacity={0.62}
      />

      {/* sobrancelhas */}
      <path
        d="M62 58c10 8 18 4 22-2M114 56c-10 8-18 4-22-2"
        className="stroke-[var(--foreground)]"
        strokeWidth={2.75}
        strokeLinecap="round"
        fill="none"
        opacity={0.88}
      />

      {/* olhos */}
      <ellipse
        cx={72}
        cy={72}
        rx={9}
        ry={11}
        className="fill-[var(--popover)] stroke-[var(--foreground)]"
        strokeWidth={2}
        opacity={1}
      />
      <ellipse
        cx={104}
        cy={72}
        rx={9}
        ry={11}
        className="fill-[var(--popover)] stroke-[var(--foreground)]"
        strokeWidth={2}
      />
      <circle cx={74} cy={74} r={4.8} className="fill-[var(--foreground)]" />
      <circle cx={106} cy={74} r={4.8} className="fill-[var(--foreground)]" />
      <circle cx={76.5} cy={71} r={2} className="fill-[var(--popover)]" />
      <circle cx={108.5} cy={71} r={2} className="fill-[var(--popover)]" />

      {/* lágrima */}
      <path
        d="M112 78c0 6 4.5 14 6 20 1.5-5.5 6-14 6-20a6 6 0 1 0-12 0z"
        fill="url(#bcl-empty-tear)"
        className="stroke-[color-mix(in_srgb,var(--color-brand-strong)_80%,var(--foreground))]"
        strokeWidth={0.75}
      />
      <ellipse
        cx={115}
        cy={81}
        rx={2.2}
        ry={3}
        className="fill-[var(--popover)]"
        opacity={0.95}
      />

      {/* boca */}
      <path
        d="M78 92c4 6 10 6 14 4 2-1 4-1 6 1"
        className="stroke-[var(--foreground)]"
        strokeWidth={2.5}
        strokeLinecap="round"
        fill="none"
        opacity={0.88}
      />
    </svg>
  );
}