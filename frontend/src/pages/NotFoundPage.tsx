import Header from "../components/Header";

function NotFoundPage() {
  return (
    <>
      <Header />
      <main className="py-10 px-20">
        <h1 className="text-center text-6xl font-bold ">
          Сторінку не знайдено
        </h1>
      </main>
    </>
  );
}

export default NotFoundPage;
