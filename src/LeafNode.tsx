// src/LeafNode.tsx
import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

// Props que nuestro nodo personalizado recibirá
interface LeafNodeData {
  tooltipContent: string;
  rotation: number;
}

// Usamos memo para optimizar el rendimiento, evitando re-renderizados innecesarios
const LeafNode = memo(({ data }: NodeProps<LeafNodeData>) => {
  return (
    <div
      className="leaf-node-wrapper"
      data-tooltip-id="commit-tooltip"
      data-tooltip-content={data.tooltipContent}
      style={{ transform: `rotate(${data.rotation}deg)` }} // Aplicamos la rotación
    >
      {/* Este SVG dibuja una forma de hoja literal */}
      <svg viewBox="0 0 60 100" className="leaf-svg" preserveAspectRatio="none">
        <path
          d="M30,100 C60,75 60,50 30,0 C0,50 0,75 30,100z"
          className="leaf-path"
        />
      </svg>

      {/* Handles son los puntos de conexión. Los hacemos invisibles. */}
      <Handle type="target" position={Position.Top} className="handle-hidden" />
      <Handle type="source" position={Position.Bottom} className="handle-hidden" />
    </div>
  );
});

export default LeafNode;