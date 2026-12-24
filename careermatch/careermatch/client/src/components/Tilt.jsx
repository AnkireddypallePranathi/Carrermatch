// A card that leans towards the mouse, for a 3D feel
export default function Tilt({ className = '', children, ...props }) {
  function move(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    e.currentTarget.style.transform = `perspective(700px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg) translateY(-3px)`;
  }
  return (
    <div className={`tilt ${className}`} onMouseMove={move}
      onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }} {...props}>
      {children}
    </div>
  );
}
