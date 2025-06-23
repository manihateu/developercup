"use client";

export default function StackDiagram() {
  const stack = [
    { center: true, name: "", icon: "", x: "50%", y: "50%" },
    { name: "Next.js", icon: "/icons/next.svg", x: "30%", y: "50%" },
    { name: "React", icon: "/icons/react.svg", x: "20%", y: "20%" },
    { name: "Tailwind", icon: "/icons/tailwind.svg", x: "80%", y: "30%" },
    { name: "Redux", icon: "/icons/redux.svg", x: "15%", y: "70%" },
    { name: "Effector", icon: "/icons/effector.svg", x: "75%", y: "75%" },
    { name: "TypeScript", icon: "/icons/typescript.svg", x: "35%", y: "85%" },
    { name: "Framer Motion", icon: "/icons/motion.svg", x: "65%", y: "10%" },
    { name: "Nest.js", icon: "/icons/nestjs.svg", x: "45%", y: "20%" },
    { name: "PostgreSQL", icon: "/icons/pg.svg", x: "55%", y: "100%" },
  ];

  return (
    <div className="relative w-full max-w-4xl h-[500px] mx-auto mt-20">
      <div className="absolute inset-0 animate-[spin_40s_linear_infinite] origin-center">
        <svg className="absolute w-full h-full z-0 pointer-events-none">
          {stack
            .filter((node) => !node.center)
            .map((node, idx) => (
              <line
                key={idx}
                x1="50%"
                y1="50%"
                x2={node.x}
                y2={node.y}
                stroke="#8883"
                strokeWidth="1.5"
              />
            ))}
        </svg>

        {stack.map((node, i) => (
          <div
            key={i}
            className={`absolute z-10 flex items-center justify-center rounded-full shadow-xl ${
              node.center ? "bg-white p-2" : ""
            }`}
            style={{
              left: `calc(${node.x} - 24px)`,
              top: `calc(${node.y} - 24px)`,
              width: node.size || "48px",
              height: node.size || "48px",
              backgroundColor: node.center ? "white" : "transparent",
              padding: node.center ? "10px" : "0",
            }}
          >
            {node.center ? (
              <p className="animate-[spin_40s_linear_infinite_reverse] text-black font-bold">
                Сайт
              </p>
            ) : (
              <img
                src={node.icon}
                alt={node.name}
                title={node.name}
                className={`w-full h-full object-contain animate-[spin_40s_linear_infinite_reverse] ${
                  node.center ? "" : " transition duration-300"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
