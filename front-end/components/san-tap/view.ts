/**
 * Góc nhìn mặc định: nghiêng ~40° so với phương thẳng đứng và xoay nhẹ
 * để thấy được mặt bên công trình. Tách riêng để component không phải tải three.js sớm.
 *
 * Camera trực giao nên khoảng cách không đổi kích thước hình; đặt camera xa (~1000 m)
 * để khi xoay gần nằm ngang, mặt đất phía dưới màn hình không bị near plane cắt mất.
 */
export const SAN_TAP_HOME = [-210, 750, 615] as const
