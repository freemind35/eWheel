import React from 'react';

export const CandleStickShape = (props: any) => {
    const { x, width, payload, domainMin, domainMax, chartHeight } = props;

    if (!payload || !domainMin || !domainMax || !chartHeight) return null;

    const { open, close, high, low } = payload;
    const isGrowing = close > open;
    const color = isGrowing ? '#26a69a' : '#ef5350';

    // Calculate scaling factor: pixels per unit value
    // Recharts coordinates: 0 is top.
    const domainRange = domainMax - domainMin;
    const scale = chartHeight / domainRange;

    // Convert values to pixels
    // y = (domainMax - value) * scale
    const yOpen = (domainMax - open) * scale;
    const yClose = (domainMax - close) * scale;
    const yHigh = (domainMax - high) * scale;
    const yLow = (domainMax - low) * scale;

    const bodyTop = Math.min(yOpen, yClose);
    const bodyHeight = Math.max(1, Math.abs(yOpen - yClose)); // Ensure min height 1px

    // Center of the bar
    const center = x + width / 2;

    return (
        <g stroke={color} strokeWidth="1" fill={color}>
            {/* Wick */}
            <line x1={center} y1={yHigh} x2={center} y2={yLow} />
            {/* Body */}
            <rect x={x} y={bodyTop} width={width} height={bodyHeight} stroke="none" />
        </g>
    );
};
