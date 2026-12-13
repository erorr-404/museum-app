import { type ExhibitionRead } from "../api/generated/client";
import { H3 } from "./Layout/Headers";
import NotFoundImage from "../assets/notfound.png";

type ExhibitionProps = {
  exhibition: ExhibitionRead;
};

function Exhibition({ exhibition }: ExhibitionProps) {
  return (
    <article
      key={exhibition.id}
      className="rounded-xl bg-white py-10 px-6 shadow flex flex-row gap-5"
    >
      <img
        className="rounded aspect-6/4 object-cover h-56"
        src={exhibition.photo === null ? NotFoundImage : exhibition.photo.url}
        alt={`Image of ${exhibition.title}`}
      />
      <div className="flex flex-col">
        <H3 className="text-left">{exhibition.title}</H3>
        {exhibition.description && (
          <p className="mt-2 line-clamp-4 text-slate-700">
            {exhibition.description}
          </p>
        )}
        <p className="mt-2 text-sm text-slate-600">
          {exhibition.start_date} — {exhibition.end_date}
        </p>
        <p className="mt-1 textsm text-slate-700">
          Експонатів: {exhibition.exhibits.length}
        </p>
      </div>
    </article>
  );
}

export default Exhibition;
