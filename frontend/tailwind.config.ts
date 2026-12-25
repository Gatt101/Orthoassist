import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    // Chat markdown ships its own Tailwind classes (list bullets, tables, code blocks).
    "./node_modules/streamdown/dist/*.js",
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
  			mono: ['var(--font-mono)', 'ui-monospace', 'monospace']
  		},
  		transitionTimingFunction: {
  			DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)'
  		},
  		keyframes: {
  			reveal: {
  				from: { clipPath: 'inset(-8px 100% -8px 0)' },
  				to: { clipPath: 'inset(-8px 0 -8px 0)' }
  			}
  		},
  		animation: {
  			reveal: 'reveal 900ms cubic-bezier(0.22, 1, 0.36, 1) 150ms backwards'
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			machine: 'var(--machine)',
  			wax: 'var(--wax)',
  			critical: 'var(--critical)',
  			triage: {
  				red: 'var(--triage-red)',
  				amber: 'var(--triage-amber)',
  				green: 'var(--triage-green)'
  			}
  		}
  	}
  },
  plugins: [tailwindcssAnimate],
};

export default config;
