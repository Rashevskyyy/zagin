// Fixed world coordinates keep the scenery aligned with combat and pointer input.
export function paintLedge(ctx: CanvasRenderingContext2D, left: number, right: number, y: number, bottom: number) {
  const lip = ctx.createLinearGradient(0, y, 0, bottom);
  lip.addColorStop(0, '#736758');
  lip.addColorStop(0.025, '#403b38');
  lip.addColorStop(0.12, '#29282c');
  lip.addColorStop(1, '#161820');
  ctx.fillStyle = lip;
  ctx.fillRect(left, y, right - left, bottom - y);
  ctx.strokeStyle = '#211f24';
  ctx.lineWidth = 2;
  for (let x = Math.floor(left / 104) * 104; x < right; x += 104) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9, y + 9);
    ctx.lineTo(x - 7, y + 18);
    ctx.stroke();
  }
}

export function paintWings(ctx: CanvasRenderingContext2D, left: number, right: number, top: number, bottom: number, width: number) {
  for (const [start, end] of [[left, 0], [width, right]]) {
    if (end <= start) continue;
    ctx.fillStyle = '#171920';
    ctx.fillRect(start, top, end - start, bottom - top);
    for (let row = 0, y = top; y < bottom; y += 46, row++) {
      for (let x = start - (row % 2) * 46; x < end; x += 92) {
        const a = Math.max(start, x + 2), b = Math.min(end, x + 91);
        ctx.fillStyle = row % 3 ? '#2b2c33' : '#303039';
        ctx.fillRect(a, y + 2, b - a, 42);
        ctx.fillStyle = '#424047';
        ctx.fillRect(a, y + 2, b - a, 1);
      }
    }
  }
}
