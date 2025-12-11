import { Layout } from "@/components/layout/Layout";

const Privacy = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-8 text-center">
            Privacy Policy
          </h1>

          <div className="bg-card rounded-2xl border border-border p-8 space-y-6">
            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Your Privacy Matters
              </h2>
              <p className="text-muted-foreground">
                ToolBox is designed with privacy as a core principle. All image
                processing happens entirely in your browser — your files are
                never uploaded to our servers.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Data Collection
              </h2>
              <p className="text-muted-foreground">
                We do not collect, store, or process any of your images or
                personal data. Your files remain on your device at all times.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Local Storage
              </h2>
              <p className="text-muted-foreground">
                We may use browser local storage to remember your preferences
                (like recently used tools or settings). This data stays on your
                device and is never transmitted.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Third-Party Services
              </h2>
              <p className="text-muted-foreground">
                We do not use any third-party analytics, advertising, or
                tracking services. Your privacy is fully protected.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Contact
              </h2>
              <p className="text-muted-foreground">
                If you have any questions about our privacy practices, please
                contact us through our contact page.
              </p>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Privacy;
