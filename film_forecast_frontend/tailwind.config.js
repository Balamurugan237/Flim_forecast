/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                darkBg: '#0B0E14',
                cardBg: 'rgba(255, 255, 255, 0.05)',
                cardBorder: 'rgba(255, 255, 255, 0.1)',
                neonPurple: '#B53471',
                neonCyan: '#00D2D3',
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'neon-gradient': 'linear-gradient(to right, #B53471, #00D2D3)',
            }
        },
    },
    plugins: [],
}
