export const metadata = {
  title: 'Quinn Tracker - Post Post Podcast',
  description: 'Guest pipeline tracker for The Post Post Podcast',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', backgroundColor: '#0a0a0a', color: '#fafafa' }}>
        {children}
      </body>
    </html>
  )
}
