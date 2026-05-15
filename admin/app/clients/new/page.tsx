import { ClientForm } from "@/components/ClientForm";

export default function NewClientPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">New client</h1>
      <ClientForm />
    </div>
  );
}
