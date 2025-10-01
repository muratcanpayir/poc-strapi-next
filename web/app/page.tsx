import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Next.js + Strapi PoC</h1>
      <Card>
        <CardContent className="p-6">
          <p className="text-slate-700">
            Content is managed in <strong>Strapi</strong> and rendered here with <strong>Next.js</strong>.
            Use the top navigation to browse <em>Technology</em> and <em>Sports</em> posts.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
