import { BadRequestException } from "@nestjs/common";

export const imageLimit = 2 * 1024 * 1024;
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const jpegSof = new Set([0xc0, 0xc1, 0xc2]);

function jpegSize(data: Buffer) {
  if (
    data.length < 4 ||
    data.readUInt16BE(0) !== 0xffd8 ||
    data.readUInt16BE(data.length - 2) !== 0xffd9
  )
    return;
  let position = 2;
  while (position + 4 <= data.length && data[position] === 0xff) {
    while (position + 1 < data.length && data[position + 1] === 0xff)
      position++;
    if (position + 4 > data.length) break;
    const marker = data[position + 1];
    const size = data.readUInt16BE(position + 2);
    if (size < 2 || position + 2 + size > data.length || marker === 0xda) break;
    if (jpegSof.has(marker) && size >= 8) {
      return {
        mime: "image/jpeg",
        width: data.readUInt16BE(position + 7),
        height: data.readUInt16BE(position + 5),
      };
    }
    position += size + 2;
  }
}

export function inspectImage(data: Buffer | undefined) {
  if (!data?.length || data.length > imageLimit)
    throw new BadRequestException("Cần ảnh PNG hoặc JPEG tối đa 2 MiB");
  const png =
    data.length >= 45 &&
    data.subarray(0, 8).equals(pngSignature) &&
    data.readUInt32BE(8) === 13 &&
    data.toString("ascii", 12, 16) === "IHDR" &&
    data.toString("ascii", data.length - 8, data.length - 4) === "IEND";
  const header = png
    ? {
        mime: "image/png",
        width: data.readUInt32BE(16),
        height: data.readUInt32BE(20),
      }
    : jpegSize(data);
  if (
    !header ||
    !header.width ||
    !header.height ||
    header.width > 4096 ||
    header.height > 4096
  ) {
    throw new BadRequestException(
      "Ảnh PNG/JPEG cần có kích thước hợp lệ, tối đa 4096 px mỗi chiều",
    );
  }
  return { ...header, byteLength: data.length };
}

export function meetsResolution(width: number, height: number) {
  return Math.max(width, height) >= 640 && Math.min(width, height) >= 480;
}
