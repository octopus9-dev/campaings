import { Btn, Shell, usePageMeta } from "@/components/site";

export default function NotFound() {
  usePageMeta("Page not found", "This page does not exist.");
  return (
    <Shell>
      <section className="mx-auto max-w-3xl px-5 py-28 text-center">
        <p className="font-display text-[160px] font-medium leading-none text-accent">404</p>
        <h1 className="font-display mt-4 text-4xl font-medium">Off brief.</h1>
        <p className="mt-3 text-muted-foreground">This page isn’t part of the campaign.</p>
        <Btn href="/" className="mt-8">Back home</Btn>
      </section>
    </Shell>
  );
}
