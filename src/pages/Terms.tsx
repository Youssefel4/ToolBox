import { Layout } from "@/components/layout/Layout";

const Terms = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-8 text-center">
            Terms of Service
          </h1>

          <div className="bg-card rounded-2xl border border-border p-8 space-y-6">
            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Acceptance of Terms
              </h2>
              <p className="text-muted-foreground">
                By using ToolBox, you agree to these terms. Our tools are
                provided free of charge for personal and commercial use.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Service Description
              </h2>
              <p className="text-muted-foreground">
                ToolBox provides browser-based image processing tools. All
                processing occurs locally on your device. We make no guarantees
                about service availability or specific results.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                User Responsibilities
              </h2>
              <p className="text-muted-foreground">
                You are responsible for the content you process. Do not use our
                tools for illegal purposes or to process content you don't have
                rights to.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Limitation of Liability
              </h2>
              <p className="text-muted-foreground">
                ToolBox is provided "as is" without warranties. We are not
                liable for any damages arising from use of our services.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold mb-3">
                Changes to Terms
              </h2>
              <p className="text-muted-foreground">
                We may update these terms at any time. Continued use of ToolBox
                constitutes acceptance of any changes.
              </p>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Terms;
