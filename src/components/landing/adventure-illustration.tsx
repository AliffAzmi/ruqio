/** Original decorative concept artwork, informed by the supplied Claude reference. */
export function AdventureIllustration() {
  return (
    <svg viewBox="0 0 560 500" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="landing-sky" x2="0" y2="1">
          <stop stopColor="#A9DCF7" />
          <stop offset="1" stopColor="#E2F3FD" />
        </linearGradient>
        <linearGradient id="landing-grass" x2="0" y2="1">
          <stop stopColor="#6FCF5E" />
          <stop offset="1" stopColor="#24995C" />
        </linearGradient>
      </defs>
      <rect width="560" height="500" rx="28" fill="url(#landing-sky)" />
      <circle cx="460" cy="76" r="38" fill="#FFC928" />
      <g fill="white">
        <path d="M45 102c-10-26 23-43 41-28 11-38 62-32 65 2 33-8 46 23 28 36H45Z" />
        <path d="M330 155c-9-19 10-39 29-31 8-28 46-27 54-2 25-5 41 21 24 32Z" />
      </g>
      <path d="M0 234Q90 142 203 244Q321 130 430 226Q493 168 560 215V500H0Z" fill="#6FCF5E" />
      <path d="M0 333Q100 231 243 318Q411 216 560 309V500H0Z" fill="url(#landing-grass)" />
      <path d="M560 350Q425 317 469 390T355 500H560Z" fill="#A9DCF7" />
      <path
        d="M141 500C104 431 236 444 242 368S127 303 182 255S310 270 327 206"
        fill="none"
        stroke="#F5E6C8"
        strokeWidth="57"
        strokeLinecap="round"
      />
      <path
        d="M141 500C104 431 236 444 242 368S127 303 182 255S310 270 327 206"
        fill="none"
        stroke="white"
        strokeWidth="4"
        strokeDasharray="2 17"
        strokeLinecap="round"
      />
      <g stroke="#1B2A4A" strokeWidth="3">
        <circle cx="181" cy="265" r="25" fill="white" />
        <path d="m170 265 8 8 15-17" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="242" cy="365" r="29" fill="#FFC928" />
        <path
          d="m242 347 5 11 12 2-9 9 2 12-10-6-11 6 2-12-9-9 13-2Z"
          fill="white"
          strokeWidth="2"
        />
      </g>
      <g>
        <path d="M327 207v-66" stroke="#1B2A4A" strokeWidth="5" strokeLinecap="round" />
        <path d="M330 141h54l-13 17 13 17h-54Z" fill="#FFB58A" stroke="#1B2A4A" strokeWidth="3" />
      </g>
      <g fill="#24995C">
        <path d="m52 276 23-63 24 63Z" />
        <path d="m416 277 29-80 30 80Z" />
        <path d="m20 400 23-63 23 63Z" />
      </g>
      <g stroke="#F5E6C8" strokeWidth="8" strokeLinecap="round">
        <path d="M75 269v31M445 267v33M43 390v32" />
      </g>
      <g transform="translate(351 337) rotate(-8)">
        <path
          d="M38 20C9-8 5-30 35-17c11 5 16 17 16 30"
          fill="#24995C"
          stroke="#1B2A4A"
          strokeWidth="3"
        />
        <path
          d="M44 18C46-21 77-37 82-15c4 17-14 31-38 33Z"
          fill="#6FCF5E"
          stroke="#1B2A4A"
          strokeWidth="3"
        />
        <path
          d="M4 72c0-37 16-57 39-57s45 29 45 58c0 30-20 47-43 47S4 105 4 72Z"
          fill="#F5E6C8"
          stroke="#1B2A4A"
          strokeWidth="3"
        />
        <path
          d="M9 104-12 115M79 104l20 4"
          stroke="#1B2A4A"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="29" cy="65" r="4" fill="#1B2A4A" />
        <circle cx="61" cy="65" r="4" fill="#1B2A4A" />
        <path
          d="M36 79q10 11 20 0"
          fill="none"
          stroke="#1B2A4A"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="19" cy="77" rx="8" ry="5" fill="#EFA6B9" />
        <ellipse cx="72" cy="77" rx="8" ry="5" fill="#EFA6B9" />
      </g>
      <g fill="#FFC928">
        <path d="m117 162 4 10 11 1-9 7 3 11-9-6-9 6 3-11-9-7 11-1Z" />
        <path d="m505 255 4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1Z" />
      </g>
      <g fill="white">
        <circle cx="73" cy="364" r="5" />
        <circle cx="65" cy="374" r="5" />
        <circle cx="80" cy="376" r="5" />
        <circle cx="321" cy="441" r="5" />
        <circle cx="314" cy="451" r="5" />
        <circle cx="329" cy="452" r="5" />
      </g>
      <g fill="#FFC928">
        <circle cx="74" cy="374" r="4" />
        <circle cx="322" cy="450" r="4" />
      </g>
    </svg>
  );
}
