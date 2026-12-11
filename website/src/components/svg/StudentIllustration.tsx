const StudentIllustration = () => (
  <svg
    viewBox="0 0 440 400"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full"
    style={{ maxWidth: 420 }}
  >
    <defs>
      <linearGradient id="sgc1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#122B20" />
        <stop offset="100%" stopColor="#0D2018" />
      </linearGradient>
      <linearGradient id="sgc2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
      </linearGradient>
      <linearGradient id="sgBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0485F7" />
        <stop offset="100%" stopColor="#1A52D9" />
      </linearGradient>
      <linearGradient id="sgGreen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00BC7D" />
        <stop offset="100%" stopColor="#009966" />
      </linearGradient>
      <filter id="sglow">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <filter id="sshadow">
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
      fill="rgba(0,188,125,0.07)"
      filter="url(#sglow)"
    />
    <g className="auth-float-a" filter="url(#sshadow)">
      <rect
        x="90"
        y="60"
        width="200"
        height="255"
        rx="14"
        fill="url(#sgc1)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="90"
        y="60"
        width="200"
        height="42"
        rx="14"
        fill="rgba(0,188,125,0.18)"
      />
      <rect x="90" y="88" width="200" height="14" fill="rgba(0,188,125,0.18)" />
      <rect
        x="104"
        y="73"
        width="48"
        height="16"
        rx="8"
        fill="rgba(0,188,125,0.35)"
        stroke="rgba(0,188,125,0.5)"
        strokeWidth="0.8"
      />
      <rect
        x="109"
        y="78"
        width="30"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.4)"
      />
      <rect
        x="236"
        y="74"
        width="38"
        height="14"
        rx="7"
        fill="rgba(4,133,247,0.22)"
        stroke="rgba(4,133,247,0.4)"
        strokeWidth="0.8"
      />
      <rect
        x="241"
        y="78"
        width="28"
        height="6"
        rx="3"
        fill="rgba(4,133,247,0.5)"
      />
      <rect
        x="104"
        y="104"
        width="172"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.07)"
      />
      <rect x="104" y="104" width="52" height="4" rx="2" fill="url(#sgGreen)" />
      <rect
        x="104"
        y="118"
        width="152"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.22)"
      />
      <rect
        x="104"
        y="128"
        width="112"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="150"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="146"
        width="90"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <circle cx="112" cy="170" r="7" fill="url(#sgBlue)" />
      <path
        d="M109 170l2 2 4-4"
        stroke="white"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="126"
        y="166"
        width="100"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.30)"
      />
      <circle
        cx="112"
        cy="190"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="186"
        width="76"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="210"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="206"
        width="86"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <line
        x1="104"
        y1="230"
        x2="276"
        y2="230"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="1"
      />
      <rect
        x="104"
        y="240"
        width="60"
        height="24"
        rx="12"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="0.8"
      />
      <rect
        x="112"
        y="248"
        width="28"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.18)"
      />
      <rect
        x="176"
        y="240"
        width="80"
        height="24"
        rx="12"
        fill="url(#sgBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="190"
        y="248"
        width="36"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.5)"
      />
      <path
        d="M238 253l3 3-3 3"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <g className="auth-float-b" filter="url(#sshadow)">
      <rect
        x="302"
        y="44"
        width="130"
        height="112"
        rx="12"
        fill="url(#sgc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="316"
        y="58"
        width="54"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="316"
        y="72"
        width="44"
        height="28"
        rx="8"
        fill="url(#sgBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="321"
        y="78"
        width="34"
        height="16"
        rx="4"
        fill="rgba(255,255,255,0.28)"
      />
      <rect
        x="366"
        y="72"
        width="28"
        height="16"
        rx="8"
        fill="rgba(0,188,125,0.28)"
        stroke="rgba(0,188,125,0.45)"
        strokeWidth="0.8"
      />
      <rect
        x="371"
        y="77"
        width="18"
        height="6"
        rx="3"
        fill="rgba(0,188,125,0.6)"
      />
      <rect
        x="366"
        y="93"
        width="26"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <polyline
        points="316,126 328,118 340,122 352,112 364,116 376,106 388,110 400,104"
        stroke="#00BC7D"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M316 126L328 118L340 122L352 112L364 116L376 106L388 110L400 104L400 144L316 144Z"
        fill="url(#sgGreen)"
        fillOpacity="0.10"
      />
    </g>
    <g className="auth-float-c" filter="url(#sshadow)">
      <rect
        x="22"
        y="272"
        width="158"
        height="108"
        rx="12"
        fill="url(#sgc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="36"
        y="286"
        width="58"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <circle cx="40" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M37.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M57.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M77.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="312" r="7" fill="url(#sgBlue)" />
      <circle cx="100" cy="312" r="2.5" fill="rgba(255,255,255,0.8)" />
      <circle
        cx="120"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle
        cx="140"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle
        cx="160"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle cx="36" cy="336" r="3.5" fill="#00BC7D" fillOpacity="0.6" />
      <circle cx="36" cy="336" r="2" fill="#00BC7D" />
      <rect
        x="46"
        y="333"
        width="90"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <rect
        x="46"
        y="342"
        width="60"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
    </g>
    <circle cx="358" cy="186" r="5" fill="#00BC7D" fillOpacity="0.5" />
    <circle cx="358" cy="186" r="2.5" fill="#00BC7D" />
    <circle cx="52" cy="128" r="6" fill="#0485F7" fillOpacity="0.3" />
    <circle cx="52" cy="128" r="3" fill="#0485F7" fillOpacity="0.7" />
    <circle cx="408" cy="296" r="4" fill="#F59E0B" fillOpacity="0.5" />
    <line
      x1="290"
      y1="175"
      x2="302"
      y2="140"
      stroke="rgba(0,188,125,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
    <line
      x1="180"
      y1="315"
      x2="180"
      y2="288"
      stroke="rgba(0,188,125,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
  </svg>
);

export default StudentIllustration;
