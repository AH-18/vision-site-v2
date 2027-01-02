import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";

const SETTINGS_ITEMS = [
  "Account Info",
  "Subscription & Billing",
  "Notification Preferences",
  "Change Password",
  "Help & Support",
];

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" />

      <div className="space-y-3 px-6">
        {SETTINGS_ITEMS.map((item) => (
          <Card key={item} className="flex items-center justify-between py-4">
            <span className="text-sm text-grey-100">{item}</span>
            <span className="text-grey-500">&gt;</span>
          </Card>
        ))}

        <button className="btn-secondary mt-6 w-full">
          Log Out
        </button>
      </div>
    </div>
  );
}
