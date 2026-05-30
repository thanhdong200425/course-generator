const AuthIllustration = () => (
  <svg
    viewBox="0 0 440 400"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full"
    style={{ maxWidth: 420 }}
  >
    <defs>
      <linearGradient id="gc1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1E3A5F" />
        <stop offset="100%" stopColor="#162A45" />
      </linearGradient>
      <linearGradient id="gc2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
      </linearGradient>
      <linearGradient id="gBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0485F7" />
        <stop offset="100%" stopColor="#1A52D9" />
      </linearGradient>
      <linearGradient id="gGreen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00BC7D" />
        <stop offset="100%" stopColor="#009966" />
      </linearGradient>
      <filter id="authGlow">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <filter id="authShadow">
        <feDropShadow
          dx="0"
          dy="4"
          stdDeviation="12"
          floodColor="#000"
          floodOpacity="0.3"
        />
      </filter>
    </defs>
    <ellipse
      cx="200"
      cy="200"
      rx="160"
      ry="100"
      fill="rgba(4,133,247,0.07)"
      filter="url(#authGlow)"
    />
    <g className="auth-float-a" filter="url(#authShadow)">
      <rect
        x="90"
        y="60"
        width="200"
        height="250"
        rx="14"
        fill="url(#gc1)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="90"
        y="60"
        width="200"
        height="42"
        rx="14"
        fill="rgba(4,133,247,0.18)"
      />
      <rect x="90" y="88" width="200" height="14" fill="rgba(4,133,247,0.18)" />
      <rect
        x="104"
        y="73"
        width="56"
        height="16"
        rx="8"
        fill="rgba(4,133,247,0.35)"
        stroke="rgba(4,133,247,0.5)"
        strokeWidth="0.8"
      />
      <rect
        x="109"
        y="78"
        width="32"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.4)"
      />
      <rect
        x="238"
        y="74"
        width="36"
        height="14"
        rx="7"
        fill="rgba(0,188,125,0.25)"
        stroke="rgba(0,188,125,0.4)"
        strokeWidth="0.8"
      />
      <circle cx="246" cy="81" r="3" fill="#00BC7D" />
      <rect
        x="104"
        y="120"
        width="18"
        height="18"
        rx="5"
        fill="rgba(4,133,247,0.25)"
      />
      <rect
        x="128"
        y="123"
        width="100"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="128"
        y="132"
        width="72"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.1)"
      />
      <circle
        cx="112"
        cy="157"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="153"
        width="80"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <circle cx="112" cy="176" r="7" fill="url(#gBlue)" />
      <path
        d="M109 176l2 2 4-4"
        stroke="white"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="126"
        y="172"
        width="96"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.28)"
      />
      <circle
        cx="112"
        cy="195"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="191"
        width="64"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="214"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="210"
        width="80"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <line
        x1="104"
        y1="235"
        x2="276"
        y2="235"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1"
      />
      <rect
        x="104"
        y="245"
        width="44"
        height="20"
        rx="10"
        fill="rgba(0,188,125,0.22)"
        stroke="rgba(0,188,125,0.3)"
        strokeWidth="0.8"
      />
      <rect
        x="108"
        y="250"
        width="36"
        height="10"
        rx="3"
        fill="rgba(0,188,125,0.4)"
      />
      <rect
        x="154"
        y="249"
        width="60"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <rect
        x="154"
        y="258"
        width="40"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
    </g>
    <g className="auth-float-b" filter="url(#authShadow)">
      <rect
        x="302"
        y="44"
        width="130"
        height="108"
        rx="12"
        fill="url(#gc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="316"
        y="58"
        width="52"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="316"
        y="72"
        width="36"
        height="22"
        rx="7"
        fill="url(#gBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="358"
        y="76"
        width="28"
        height="12"
        rx="6"
        fill="rgba(0,188,125,0.25)"
      />
      <rect
        x="361"
        y="79"
        width="22"
        height="6"
        rx="3"
        fill="rgba(0,188,125,0.5)"
      />
      <polyline
        points="316,126 328,118 340,122 352,112 364,116 376,106 388,110 400,102"
        stroke="#0485F7"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M316 126L328 118L340 122L352 112L364 116L376 106L388 110L400 102L400 140L316 140Z"
        fill="url(#gBlue)"
        fillOpacity="0.12"
      />
    </g>
    <g className="auth-float-c" filter="url(#authShadow)">
      <rect
        x="22"
        y="272"
        width="152"
        height="104"
        rx="12"
        fill="url(#gc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="36"
        y="286"
        width="60"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="36"
        y="304"
        width="124"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.08)"
      />
      <rect x="36" y="304" width="86" height="5" rx="2.5" fill="url(#gBlue)" />
      <circle cx="44" cy="324" r="5" fill="url(#gGreen)" />
      <path
        d="M41.5 324l2 2 3.5-3.5"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="62" cy="324" r="5" fill="url(#gGreen)" />
      <path
        d="M59.5 324l2 2 3.5-3.5"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="324" r="5" fill="url(#gBlue)" />
      <circle cx="80" cy="324" r="2.5" fill="rgba(255,255,255,0.7)" />
      <circle
        cx="98"
        cy="324"
        r="5"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />
      <circle
        cx="116"
        cy="324"
        r="5"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />
      <circle cx="44" cy="346" r="3.5" fill="#0485F7" fillOpacity="0.6" />
      <circle cx="44" cy="346" r="2" fill="#0485F7" />
      <rect
        x="54"
        y="343"
        width="96"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <rect
        x="54"
        y="352"
        width="64"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
    </g>
    <circle cx="358" cy="186" r="5" fill="#0485F7" fillOpacity="0.5" />
    <circle cx="358" cy="186" r="2.5" fill="#0485F7" />
    <circle cx="52" cy="128" r="6" fill="#00BC7D" fillOpacity="0.3" />
    <circle cx="52" cy="128" r="3" fill="#00BC7D" fillOpacity="0.7" />
    <circle cx="408" cy="296" r="4" fill="#F59E0B" fillOpacity="0.5" />
    <circle cx="56" cy="248" r="3" fill="#0485F7" fillOpacity="0.4" />
    <line
      x1="290"
      y1="175"
      x2="302"
      y2="140"
      stroke="rgba(4,133,247,0.25)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
    <line
      x1="174"
      y1="310"
      x2="174"
      y2="282"
      stroke="rgba(4,133,247,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
  </svg>
);

export default AuthIllustration;
