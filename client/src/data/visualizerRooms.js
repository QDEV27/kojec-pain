/**
 * Phòng mẫu: ảnh + vùng tường dạng polygon (tọa độ % 0–100 theo ảnh).
 */
export const VISUALIZER_ROOMS = [
  {
    id: 'living',
    name: 'Phòng khách',
    image:
      'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1400&q=80',
    aspect: 16 / 10,
    walls: [
      {
        id: 'left',
        label: 'Tường trái',
        polygon: [
          [0, 0],
          [58, 0],
          [58, 62],
          [42, 62],
          [42, 100],
          [0, 100],
        ],
      },
      {
        id: 'right',
        label: 'Tường phải',
        polygon: [
          [58, 0],
          [100, 0],
          [100, 100],
          [58, 100],
        ],
      },
    ],
  },
  {
    id: 'bedroom',
    name: 'Phòng ngủ',
    image:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80',
    aspect: 16 / 10,
    walls: [
      {
        id: 'main',
        label: 'Tường chính',
        polygon: [
          [8, 5],
          [72, 8],
          [72, 78],
          [8, 82],
        ],
      },
      {
        id: 'side',
        label: 'Tường bên',
        polygon: [
          [72, 8],
          [100, 0],
          [100, 100],
          [72, 78],
        ],
      },
    ],
  },
  {
    id: 'dining',
    name: 'Phòng ăn',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
    aspect: 16 / 10,
    walls: [
      {
        id: 'back',
        label: 'Tường sau',
        polygon: [
          [15, 0],
          [85, 0],
          [85, 70],
          [15, 70],
        ],
      },
      {
        id: 'left',
        label: 'Tường trái',
        polygon: [
          [0, 0],
          [15, 0],
          [15, 70],
          [0, 100],
        ],
      },
    ],
  },
  {
    id: 'exterior',
    name: 'Ngoại thất',
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
    aspect: 16 / 10,
    walls: [
      {
        id: 'facade',
        label: 'Mặt tiền',
        polygon: [
          [20, 18],
          [80, 12],
          [82, 78],
          [18, 82],
        ],
      },
    ],
  },
];
