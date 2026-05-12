/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                slate: {
                    50: '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    300: '#cbd5e1',
                    400: '#94a3b8',
                    500: '#64748b',
                    600: '#475569',
                    700: '#334155',
                    800: '#1e293b',
                    900: '#0f172a',
                    950: '#020617',
                },
                emerald: {
                    500: '#10b981',
                    600: '#059669',
                    950: '#022c22',
                },
                indigo: {
                    500: '#6366f1',
                    900: '#312e81',
                    950: '#1e1b4b',
                },
                amber: {
                    500: '#f59e0b',
                    900: '#78350f',
                    950: '#451a03',
                },
            },
        },
    },
    plugins: [],
}
