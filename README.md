# World Time

DST-accurate world clock and interactive time zone converter.

**Live:** [https://worldtime.othrys.be](https://worldtime.othrys.be)

## How it works

The app runs **100% in your browser**. Your data is not uploaded to a server, **no account** is required, and the product does not rely on **tracking cookies**.

Clock display, city search, map interaction, and theme preference use client-side logic (plus optional server clock calibration via a minimal public time API when deployed). See the live site privacy policy for details on anonymous, cookieless aggregate page metrics on the hosted deployment.

## Run locally

```bash
npm install
npm run dev
```

Other useful commands: `npm run check` (lint and unit tests), `npm run build` (production build).

Designed for deployment at `https://worldtime.othrys.be` (Vite + optional Vercel serverless `api/time` for clock sync).

## License

See [LICENSE](LICENSE).