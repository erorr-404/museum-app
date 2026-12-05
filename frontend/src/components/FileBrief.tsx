import type { FileRead } from "../api/generated/client";
import FileImage from "../assets/file.png";

function FileBrief({ file }: { file: FileRead }) {
  const imageUrl =
    file.mime === "image/png" ||
    file.mime === "image/jpeg" ||
    file.mime === "image/jpg"
      ? file.url
      : FileImage;

  return (
    <div className="hover:bg-gray-300 hover:cursor-pointer flex flex-col items-center justify-center p-3 rounded w-45 h-45 aspect-square ">
      <img src={imageUrl} alt="image of file" className="h-30 object-cover " />
      <p className="text-sm">{file.original_name}</p>
    </div>
  );
}

export default FileBrief;
