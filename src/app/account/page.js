import AccountClient from "./AccountClient";

export const metadata = { title: "My Account — Inspire Interiors" };

export default function AccountPage() {
  return (
    <div className="account-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-5xl mx-auto">
        <p className="eyebrow mb-3">Client Portal</p>
        <h1 className="display text-4xl md:text-5xl mb-10">Your <em className="gold-text not-italic">private salon</em></h1>
        <AccountClient />
      </div>
    </div>
  );
}
