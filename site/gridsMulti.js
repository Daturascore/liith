export const patterns = {
  Abscide: (grid, rows, cols) => {

    const cx = Math.floor(rows / 2), cz = Math.floor(cols / 2);
    let radius = Math.min(cx, cz) * 1.5;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (Math.sqrt((i - cx) ** 2 + (j - cz) ** 2) <= radius && i <= cx) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Orgen: (grid, rows) => {
    const startX = Math.floor((rows * 4) / 5);
    for (let i = startX; i < rows; i++) {
      grid[i].fill(1);
    }
  },
  Zenith: (grid, rows, cols) => {
    const activeCells = 15, offset = Math.floor((cols - activeCells) / 2);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (
          (i === 0 || i === rows - 1) && j >= offset && j < offset + activeCells ||
          (j === 0 || j === cols - 1) && i >= offset && i < offset + activeCells
        ) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Srine: (grid, rows, cols) => {
    const centerRow = Math.floor(rows / 2);
    const centerCol = Math.floor(cols / 2);
    const arcRadius = Math.floor(Math.min(rows, cols) / 3);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const distToTop = Math.sqrt((i - centerRow) ** 2 + (j - centerCol - arcRadius) ** 2);
        const distToBottom = Math.sqrt((i - centerRow) ** 2 + (j - centerCol + arcRadius) ** 2);
        const distToLeft = Math.sqrt((i - centerRow - arcRadius) ** 2 + (j - centerCol) ** 2);
        const distToRight = Math.sqrt((i - centerRow + arcRadius) ** 2 + (j - centerCol) ** 2);
        if (
          (i <= centerRow && distToTop <= arcRadius && i > centerRow - arcRadius) ||
          (i >= centerRow && distToBottom <= arcRadius && i < centerRow + arcRadius) ||
          (j <= centerCol && distToLeft <= arcRadius && j > centerCol - arcRadius) ||
          (j >= centerCol && distToRight <= arcRadius && j < centerCol + arcRadius)
        ) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Forum: (grid, rows, cols) => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if ((i % 3 === 0) || (j % 3 === 0)) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Altaar: (grid, rows, cols) => {
    const startX = Math.floor(rows / 3);
    const endX = Math.floor((rows * 3) / 3);
    const startY = Math.floor(cols / 3);
    const endY = Math.floor((cols * 3) / 3);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (i >= startX && i < endX && j >= startY && j < endY) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Zefir: (grid, rows, cols) => {
    const halfHeight = Math.floor(rows / 2);
    const baseWidth = Math.floor(cols / 2);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if ((i < halfHeight && j >= baseWidth - i && j <= baseWidth + i) ||
            (i >= halfHeight && j >= i - halfHeight && j <= cols - (i - halfHeight))) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Triane: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (Math.abs(i - centerX) + Math.abs(j - centerY) < Math.min(rows, cols) / 3) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Divina: (grid, rows, cols) => {
    const hexHeight = Math.floor(rows / 4);
    const hexWidth = Math.floor(cols / 4);
    const center1 = [Math.floor(rows / 4), Math.floor(cols / 4)];
    const center2 = [Math.floor(rows / 4), Math.floor((3 * cols) / 4)];
    const drawHexagon = (centerX, centerY, height, width) => {
      for (let i = -height; i <= height; i++) {
        const start = Math.max(0, centerY - Math.abs(i) * (width / height));
        const end = Math.min(cols - 1, centerY + Math.abs(i) * (width / height));
        for (let j = Math.floor(start); j <= Math.floor(end); j++) {
          grid[centerX + i][j] = 1;
        }
      }
    };
    drawHexagon(center1[0], center1[1], hexHeight, hexWidth);
    drawHexagon(center2[0], center2[1], hexHeight, hexWidth);
  },
  Olympe: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if ((i + j) % 2 === 0 && Math.abs(i - centerX) + Math.abs(j - centerY) < Math.min(rows, cols) / 2) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Vesperion: (grid, rows, cols) => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if ((i + j) % 3 === 0) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Cruxia: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (i === centerX || j === centerY) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Circe: (grid, rows, cols) => {
  
    const combWidth = 2;   
  
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
         
        grid[i][j] = (i % combWidth === 0) ? 1 : 0;
      }
    }
  },

  Astrium: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);
    const radius = Math.min(centerX, centerY) - 1;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const distance = Math.sqrt((i - centerX) ** 2 + (j - centerY) ** 2);
        if (distance <= radius && (i === centerX || j === centerY)) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Duomo: (grid, rows, cols) => {
    const step = 2;  
    let offset = 0;  

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if ((j + offset) % step === 0) {
          grid[i][j] = 1;
        }
      }
      offset = (offset + step) % cols;  
    }
  },
  Sonapse: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);

    const generateBranch = (x, y, size, depth) => {
      if (depth === 0 || size < 1) return;

      for (let i = -size; i <= size; i++) {
        if (x + i >= 0 && x + i < rows && y >= 0 && y < cols) {
          grid[x + i][y] = 1;
        }
      }

      if (x - 1 >= 0 && y - size >= 0) {
        generateBranch(x - Math.ceil(size / 2), y - size, Math.floor(size / 2), depth - 1);
      }
      if (x + 1 < rows && y + size < cols) {
        generateBranch(x + Math.ceil(size / 2), y + size, Math.floor(size / 2), depth - 1);
      }
    };

    generateBranch(centerX, centerY, Math.floor(cols / 4), 4);
  },
  Sispir: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);
    const outerRadius = Math.min(centerX, centerY) - 1;
    const innerRadius = Math.floor(outerRadius / 2);

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const dist = Math.sqrt((i - centerX) ** 2 + (j - centerY) ** 2);
        if (
          (dist <= outerRadius && dist > innerRadius && (i + j) % 5 === 0) ||
          (dist <= innerRadius && (i + j) % 4 === 0)
        ) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Arcane: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);
    const radius = Math.min(centerX, centerY) - 12;
    const crossSize = 20;

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const dist = Math.sqrt((i - centerX) ** 2 + (j - centerY) ** 2);
        if (dist <= radius || (i === centerX && Math.abs(j - centerY) <= crossSize)) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Cella: (grid, rows, cols) => {
    const waveHeight = 3;
    const waveWidth = 4;

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (Math.floor(i / waveHeight) % 2 === 0 && Math.floor(j / waveWidth) % 2 === 0) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Elysium: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const distance = Math.sqrt((i - centerX) ** 2 + (j - centerY) ** 2);
        if (Math.abs(Math.round(distance) % 2) === 0) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Oracle: (grid, rows, cols) => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if ((i % 2 === 0 && j % 6 < 2) || (i % 2 !== 0 && j % 6 >= 2)) {
          grid[i][j] = 1;
        }
      }
    }
  },
  Hekate: (grid, rows, cols) => {
    const centerX = Math.floor(rows / 2);
    const centerY = Math.floor(cols / 2);
    const theKeyHeight = 6;
    const theKeyWidth = 6;

    for (let i = 0; i < rows; i++) {
      const row = new Array(cols).fill(0);

       
      if (i === centerX) {
        for (
          let j = centerY - theKeyWidth / 2;
          j < centerY + theKeyWidth / 2;
          j++
        ) {
          row[j] = 1;  
        }
      } else if (i === centerX - 1 || i === centerX + 1) {
        row[centerY - theKeyWidth / 2] = 1;  
        row[centerY + theKeyWidth / 2 - 1] = 1;  
      }

       
      if (i === centerX - theKeyHeight || i === centerX + theKeyHeight) {
        for (
          let j = centerY - theKeyWidth / 2 - 1;
          j <= centerY + theKeyWidth / 2;
          j++
        ) {
          if (
            j === centerY - theKeyWidth / 2 - 1 ||
            j === centerY + theKeyWidth / 2
          ) {
            row[j] = 2;  
          }
        }
      }

       
      if (i === centerX) {
        row[centerY] = 1;  
      }

      grid[i] = row;
    }
  },

  Rksa: (grid, rows, cols) => {
    const cx = Math.floor(rows / 2), cz = Math.floor(cols / 2);
    const radius = Math.min(cx, cz) * 0.8;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (Math.abs(i - cx) + Math.abs(j - cz) < radius) {
          grid[i][j] = 1;
        }
      }
    }
  },
  
  Hive: (grid, rows, cols) => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if ((i + j) % 2 === 0) {
          grid[i][j] = 1;
        }
      }
    }
  },

  Striph: (grid, rows, cols) => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if ((i % 4 === 0) || (j % 4 === 0)) {
          grid[i][j] = 1;
        }
      }
    }
  },
  
  Nazaray: (grid, rows, cols) => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (Math.sin(i / 3) + Math.cos(j / 3) > 0) {
          grid[i][j] = 1;
        }
      }
    }
  },

  Merak: (grid, rows, cols) => {
    const cx = Math.floor(rows / 2), cz = Math.floor(cols / 2);
    const outerRadius = Math.min(cx, cz) * 0.8;
    const innerRadius = outerRadius * 0.5;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const dist = Math.abs(i - cx) + Math.abs(j - cz);
        if (dist < outerRadius && dist > innerRadius) {
          grid[i][j] = 1;
        }
      }
    }
  },




  Flore: (grid, rows, cols) => {
    const cx = Math.floor(rows / 2), cz = Math.floor(cols / 2);
    let radius = Math.min(cx, cz) * 1.0;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (Math.sqrt((i - cx) ** 2 + (j - cz) ** 2) <= radius) {
          grid[i][j] = 1;
        }
      }
    }
  },

  Pictor: (grid, rows, cols) => {
  
    const stepHeight = 5;   
  
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
         
        grid[i][j] = Math.floor(i / stepHeight) % 2 === 0 ? 1 : 0;
      }
    }
  },

  Jubilee: (grid, rows, cols) => {
  
    const cx = Math.floor(rows / 2), cz = Math.floor(cols / 2);
  
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const distance = Math.abs(i - cx) + Math.abs(j - cz);
         
        grid[i][j] = distance < Math.min(rows, cols) / 2 ? 1 : 0;
      }
    }
  },

  Echos: (grid, rows, cols) => {
  
    const fractalDepth = 5;   
  
    function fractal(x, y, depth) {
      if (depth === 0) return 0;
  
      const half = Math.floor(rows / 2);
      const dx = Math.abs(x - half);
      const dy = Math.abs(y - half);
  
       
      if (dx < half / depth && dy < half / depth) {
        return 1;  
      }
      return fractal(x, y, depth - 1);   
    }
  
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        grid[i][j] = fractal(i, j, fractalDepth);
      }
    }
  },

  Vanir: (grid, rows, cols, random) => {
    const points = Array.from({ length:3 }, () => ({
        x: Math.floor(random() * rows),
        y: Math.floor(random() * cols)
    }));

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            let minDist = Infinity;
            let regionIndex = -1;

            for (let k = 0; k < points.length; k++) {
                const dist = (i - points[k].x) ** 2 + (j - points[k].y) ** 2;
                if (dist < minDist) {
                    minDist = dist;
                    regionIndex = k;
                }
            }

            
            grid[i][j] = regionIndex % 2 === 0 ? 1 : 0; 
        }
    }
},



};