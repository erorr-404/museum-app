import Button from "../components/Button";
import Card from "../components/Card";
import { H3 } from "../components/Headers";
import Input from "../components/Input";

function LoginPage() {
  return (
    <main className="w-full flex-1 flex flex-col justify-center content-center">
      <Card className="flex flex-col gap-3 px-20 py-20">
        <H3 className="text-center">Login</H3>
        <Input id={"login-input"} className={""} />
        <Input id={"pwd-input"} className={""} />
        <Button
          className="mt-5"
          onClick={() => {
            alert("Logged in!");
          }}
        >
          Логін
        </Button>
      </Card>
    </main>
  );
}

export default LoginPage;
