export default function DailyCheckInCard({ placement = "desktop" }) {
  return (
    <a
      // href="/check-in"
      // data-platform-page="check-in"
      className={`daily-check-in daily-check-in--${placement}`}
    >
      <div className="check-in-art">
        <span className="check-in-sparkle">✦</span>
        <div className="check-in-calendar">
          <div className="calendar-header" />
          <div className="calendar-tick">✓</div>
        </div>
        <span className="check-in-sparkle">✦</span>
      </div>

      <div className="check-in-content">
        <h3>Daily Check-In</h3>

        <p>Check in daily, keep your streak, and earn rewards!</p>

        <span className="check-in-button">Check In Now →</span>
      </div>
    </a>
  );
}
