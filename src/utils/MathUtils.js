export function getBlockStyle(colorObj) {
    return `background: linear-gradient(135deg, ${colorObj.light} 0%, ${colorObj.main} 100%); 
            box-shadow: inset 0 -3px 0px ${colorObj.dark}, inset 0 3px 0px rgba(255,255,255,0.3), 0 4px 6px rgba(0,0,0,0.4);`;
}

export function calculateGridCoords(clientX, clientY, boardRect, offsetY = 0) {
    const gap = 4; // Must match CSS --board-gap
    const cellSize = (boardRect.width - gap * 7) / 8;
    
    // Apply Y offset so the piece center is above the finger
    const adjustedY = clientY + offsetY;
    
    const x = clientX - boardRect.left;
    const y = adjustedY - boardRect.top;
    
    // Add half gap to correctly snap to grid cells
    const col = Math.floor((x + gap / 2) / (cellSize + gap));
    const row = Math.floor((y + gap / 2) / (cellSize + gap));
    
    return { row, col, cellSize };
}