import React from 'react';
import { SignInButton, SignUpButton } from '@clerk/clerk-react';
import { Search, Zap, FileText, Shield, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-300 overflow-x-hidden font-sans selection:bg-white selection:text-black">

      <nav className="fixed top-0 w-full z-50 bg-[#09090b] border-b border-zinc-800 px-6 lg:px-12 py-5 flex justify-between items-center">
        <div className="flex items-center">
          <h1 className="font-logo text-4xl text-white pt-2">
            Cloudy<span className="text-zinc-500">.</span>
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <SignInButton mode="modal">
            <button className="text-zinc-400 hover:text-white font-medium transition-colors">
              Log in
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="bg-white text-black hover:bg-zinc-200 px-6 py-2.5 rounded-lg font-semibold transition-colors">
              Get Started
            </button>
          </SignUpButton>
        </div>
      </nav>

      <section className="relative pt-36 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16 mt-10">

          <div className="w-full lg:w-1/2 flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-8">
              Enterprise Knowledge Platform
            </div>

            <h2 className="text-5xl lg:text-7xl font-bold font-sans tracking-tight leading-[1.05] mb-6 text-white">
              Stop searching. <br />
              Start <span className="text-zinc-500 italic">knowing.</span>
            </h2>

            <p className="text-xl text-zinc-400 mb-10 max-w-xl leading-relaxed font-light">
              Unify your contracts, proposals, and policies in a single, secure environment. Instantly retrieve precise clauses and generate compliant documents based on your organization's history.
            </p>

            <div className="flex items-center gap-4 w-full sm:w-auto">
              <SignUpButton mode="modal">
                <button className="px-8 py-4 bg-white hover:bg-zinc-200 text-black rounded-lg font-bold text-lg flex items-center justify-center gap-3 transition-colors group">
                  Start Building Free
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </SignUpButton>
            </div>

            <div className="mt-8 flex gap-6 text-sm text-zinc-500 font-medium">
              <span className="flex items-center gap-2"></span>
              <span className="flex items-center gap-2"></span>
            </div>
          </div>

          <div className="w-full mt-10 md:hidden bg-[#121214] border border-zinc-800 rounded-lg p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-2">
              <div className="text-xs text-zinc-500 font-mono">/documents/Q3_Master_MSA.pdf</div>
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
                <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-4 w-3/4 bg-zinc-800 rounded-lg"></div>
              <div className="h-4 w-full bg-zinc-800 rounded-lg"></div>
              <div className="h-4 w-5/6 bg-zinc-800 rounded-lg"></div>
            </div>
            <div className="mt-4 p-3 rounded-lg bg-zinc-900 border border-zinc-800 flex gap-3 items-start">
              <Sparkles className="w-4 h-4 text-cyan-400 mt-1 shrink-0" />
              <div className="text-xs text-zinc-300">
                Found 3 liability clauses matching your query across 2 distinct documents.
              </div>
            </div>
          </div>

          <div className="w-full lg:w-1/2 relative h-[500px] hidden md:block">
            <div className="absolute right-4 top-10 w-[85%] h-full bg-[#121214] border border-zinc-800 rounded-lg p-6 shadow-2xl flex flex-col gap-4 z-10">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-2">
                <div className="text-xs text-zinc-500 font-mono">/documents/Q3_Master_MSA.pdf</div>
                <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
                  <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="h-4 w-3/4 bg-zinc-800 rounded-lg"></div>
                <div className="h-4 w-full bg-zinc-800 rounded-lg"></div>
                <div className="h-4 w-5/6 bg-zinc-800 rounded-lg"></div>
              </div>

              <div className="mt-6 p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Search className="w-4 h-4 text-white" />
                  <span className="text-sm font-semibold text-white">Extracted Clause</span>
                </div>
                <p className="text-xs text-zinc-400 font-mono leading-relaxed">
                  "Confidential Information shall not include information that is publicly known at the time of disclosure..."
                </p>
              </div>
            </div>

            <div className="absolute right-[-10px] top-4 w-[85%] h-full bg-[#0a0a0c] border border-zinc-800/50 rounded-lg z-0"></div>

            <div className="absolute left-[-20px] bottom-24 p-5 bg-white border border-zinc-200 rounded-lg shadow-xl z-20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-black text-white flex items-center justify-center rounded-lg">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-black font-bold text-lg leading-tight">4,208</p>
                  <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wide">Documents Indexed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-32 bg-[#050506] border-t border-zinc-900">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="mb-20 max-w-3xl">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white tracking-tight">
              A serious tool for serious workflows.
            </h2>
            <p className="text-xl text-zinc-400 font-light leading-relaxed">
              Cloudy is built around a robust Retrieval-Augmented Generation (RAG) architecture, designed from the ground up to handle high volumes of complex legal and corporate data securely.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">

            <div className="flex flex-col border-t border-zinc-800 pt-6">
              <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 rounded-lg">
                <Search className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Deterministic Search</h3>
              <p className="text-zinc-400 leading-relaxed text-lg font-light">
                Utilize highly precise vector embeddings to retrieve exact clauses rather than relying on keyword matching. When you need the exact indemnification terms from 2023, you get them instantly.
              </p>
            </div>

            <div className="flex flex-col border-t border-zinc-800 pt-6">
              <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Contextual Generation</h3>
              <p className="text-zinc-400 leading-relaxed text-lg font-light">
                Draft new proposals and master service agreements that automatically adhere to your company's historical linguistic and legal precedents.
              </p>
            </div>

            <div className="flex flex-col border-t border-zinc-800 pt-6">
              <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 rounded-lg">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Immutable Citations</h3>
              <p className="text-zinc-400 leading-relaxed text-lg font-light">
                Trust is paramount. Every single response generated by the platform includes explicit, verifiable page-level citations pointing directly to the source document.
              </p>
            </div>

            <div className="flex flex-col border-t border-zinc-800 pt-6">
              <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 rounded-lg">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Instant Summarization</h3>
              <p className="text-zinc-400 leading-relaxed text-lg font-light">
                Distill 100-page compliance policies into readable, actionable executive summaries in seconds using our dedicated LangChain pipelines.
              </p>
            </div>

          </div>
        </div>
      </section>

      <footer className="bg-[#09090b] border-t border-zinc-900 py-12">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center">
            <span className="font-logo text-3xl text-white pt-2">Cloudy<span className="text-zinc-500">.</span></span>
          </div>
          <p className="text-zinc-600 text-sm font-medium tracking-wide">© 2026 TEAM DUALCORE. NO RIGHTS RESERVED :{"("}</p>
          <div className="flex gap-8 text-sm font-medium text-zinc-500">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
