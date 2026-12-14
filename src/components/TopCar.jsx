// Top-down car, nose points right. Drawn whole, so it never looks clipped.
export default function TopCar({ color = "#b33a5b" }) {
  return (
    <svg viewBox="0 0 120 60" width="100%" aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 5px 6px #0008)" }}>
      <path fill="#14070c" d="M20 3h18v8H20zM82 3h18v8H82zM20 49h18v8H20zM82 49h18v8H82z" />
      <rect x="4" y="6" width="112" height="48" rx="21" fill={color} />
      <rect x="9" y="11" width="102" height="14" rx="7" fill="#fff" opacity=".16" />
      <path fill="#221019" d="M70 12q18 3 18 18t-18 18q5-18 0-36M34 14q-10 3-10 16t10 16q-3-16 0-32" />
      <rect x="39" y="13" width="28" height="34" rx="8" fill={color} stroke="#fff5" />
      <path fill={color} d="M72 9l6-6 3 2-3 6zM72 51l6 6 3-2-3-6z" />
      <path stroke="#fff3c9" strokeWidth="3" strokeLinecap="round" d="M111 17v7M111 36v7" />
      <path stroke="#ff4d6d" strokeWidth="3" strokeLinecap="round" d="M8 18v7M8 35v7" />
    </svg>
  );
}
