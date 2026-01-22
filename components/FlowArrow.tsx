import React from 'react';

interface FlowArrowProps {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    color?: string;
    strokeWidth?: number;
    dashed?: boolean;
}

export const FlowArrow: React.FC<FlowArrowProps> = ({
    fromX,
    fromY,
    toX,
    toY,
    color = '#6366f1',
    strokeWidth = 2,
    dashed = false
}) => {
    // Calculate control points for Bezier curve
    const midY = (fromY + toY) / 2;
    const controlPoint1X = fromX;
    const controlPoint1Y = midY;
    const controlPoint2X = toX;
    const controlPoint2Y = midY;

    // Create curved path
    const path = `M ${fromX} ${fromY} C ${controlPoint1X} ${controlPoint1Y}, ${controlPoint2X} ${controlPoint2Y}, ${toX} ${toY}`;

    // Calculate arrow head angle
    const angle = Math.atan2(toY - controlPoint2Y, toX - controlPoint2X);
    const arrowLength = 12;
    const arrowWidth = 8;

    const arrowPoint1X = toX - arrowLength * Math.cos(angle - Math.PI / 6);
    const arrowPoint1Y = toY - arrowLength * Math.sin(angle - Math.PI / 6);
    const arrowPoint2X = toX - arrowLength * Math.cos(angle + Math.PI / 6);
    const arrowPoint2Y = toY - arrowLength * Math.sin(angle + Math.PI / 6);

    return (
        <svg
            className="absolute pointer-events-none"
            style={{
                left: 0,
                top: 0,
                width: '100%',
                height: '100%',
                overflow: 'visible'
            }}
        >
            {/* Curved line */}
            <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeDasharray={dashed ? '5,5' : '0'}
                strokeLinecap="round"
                opacity={0.7}
            />

            {/* Arrow head */}
            <polygon
                points={`${toX},${toY} ${arrowPoint1X},${arrowPoint1Y} ${arrowPoint2X},${arrowPoint2Y}`}
                fill={color}
                opacity={0.7}
            />
        </svg>
    );
};
