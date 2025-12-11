import { Layout } from "@/components/layout/Layout";
import { Users, Zap, Shield } from "lucide-react";

const About = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              About ToolBox
            </h1>
            <p className="text-lg text-muted-foreground">
              Free, fast, and private image tools for everyone.
            </p>
          </div>

          <div className="prose prose-invert max-w-none">
            <div className="bg-card rounded-2xl border border-border p-8 mb-8">
              <h2 className="font-display text-2xl font-bold mb-4">
                Our Mission
              </h2>
              <p className="text-muted-foreground mb-4">
                We believe that essential image tools should be free, fast, and
                respect your privacy. That's why we built ToolBox — a collection
                of powerful tools that run entirely in your browser.
              </p>
              <p className="text-muted-foreground">
                No uploads to servers. No accounts required. No subscription
                fees. Just tools that work.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-card rounded-2xl border border-border p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold mb-2">Lightning Fast</h3>
                <p className="text-sm text-muted-foreground">
                  All processing happens locally in your browser for instant results.
                </p>
              </div>

              <div className="bg-card rounded-2xl border border-border p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold mb-2">100% Private</h3>
                <p className="text-sm text-muted-foreground">
                  Your files never leave your device. Complete privacy guaranteed.
                </p>
              </div>

              <div className="bg-card rounded-2xl border border-border p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold mb-2">Free Forever</h3>
                <p className="text-sm text-muted-foreground">
                  No accounts, no subscriptions, no hidden fees. Just free tools.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default About;
