import React from "react";
export default function Peak({ p }) {
  return (
    <svg
      className="peak"
      viewBox="0 0 780 290"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="sky" x2="0.2" y2="1">
          <stop stopColor="#222746" />
          <stop offset=".52" stopColor="#7977ac" />
          <stop offset=".86" stopColor="#f7ad91" />
        </linearGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#ffe7a8" />
          <stop offset="1" stopColor="#ff9675" />
        </linearGradient>
        <linearGradient id="shade">
          <stop offset=".02" stopColor="#171d30" />
          <stop offset=".18" stopColor="#171d30" />
          <stop offset="1" stopColor="#171d30" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0H780V290H0Z" />
      {Array.from({ length: 47 }, (_, i) => (
        <circle
          key={i}
          className="star"
          style={{ animationDelay: (i % 8) + "s" }}
          cx={(i * 137) % 780}
          cy={(i * i * 37) % 139}
          r={(i % 3) * 0.45 + 0.4}
          fill="white"
        />
      ))}
      <g className="rise">
        {[109, 88, 73].map((r) => (
          <circle key={r} cx="591" cy="126" r={r} fill="#ffbb89" opacity=".1" />
        ))}
        <circle cx="591" cy="126" r="63" fill="url(#sun)" />
      </g>
      <path
        fill="#776793"
        d="M0 155L210 120 405 177 456 140 522 173 661 145 729 98 780 137V290H0Z"
      />
      <path
        fill="#383957"
        d="M0 244L300 175 421 218 488 182 530 164 594 103 630 145 650 151 711 204 780 153V290H0Z"
      />
      <path
        fill="#b598a9"
        d="M421 218L530 164 594 103 567 157 544 167 544 179Z"
      />
      <path
        fill="#ffe1c0"
        d="M545 150L594 103 613 125 594 116 583 133 579 126Z"
      />
      <path
        fill="#56577d"
        d="M594 103L630 145 650 151 711 204 641 171 630 169Z"
      />
      <path fill="#222b49" d="M0 180L340 203 516 251 669 195 780 170V290H0Z" />
      <path fill="#131e35" d="M0 267L390 218 505 252 666 230 780 201V290H0Z" />
      <path
        id="road"
        d="M310 285Q610 271 518 239T558 183Q630 174 584 151L594 103"
        pathLength="100"
        stroke="#fff8"
        fill="none"
        strokeDasharray="3 5"
      />
      <use
        href="#road"
        stroke="#cff480"
        strokeWidth="3"
        style={{ strokeDasharray: p + " 100" }}
      />
      {[
        [310, 285],
        [507, 254],
        [525, 191],
        [596, 165],
        [594, 103],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="5"
          stroke="#232c41"
          strokeWidth="2"
          fill={p >= 25 * i ? "#c5f77d" : "white"}
        />
      ))}
      <path d="M594 100V75h24l-6 6 6 6h-24" stroke="white" fill="#c5f77d" />
      <path fill="url(#shade)" d="M0 0H540V290H0Z" />
    </svg>
  );
}
