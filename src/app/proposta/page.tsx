import { redirect } from "next/navigation";

// A proposta virou a "/" em 06/12/2026; o endereço antigo leva para lá.
export default function PropostaPage() {
  redirect("/");
}
