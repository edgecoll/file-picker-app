import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Home, Search, FolderOpen, FileX } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto text-center">
        <Card className="p-8 md:p-12 shadow-lg border-0 bg-card/50 backdrop-blur-sm">
          {/* Engaging Graphic */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center">
                <FileX className="w-16 h-16 md:w-20 md:h-20 text-primary" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                <span className="text-accent-foreground font-bold text-lg">?</span>
              </div>
            </div>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 font-sans text-balance">
            Oops! We couldn't find that page.
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-muted-foreground mb-8 font-mono text-pretty">
            The file you're looking for might have been moved or deleted.
          </p>

          {/* Search Bar */}
          <div className="mb-8 max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="text"
                placeholder="Search for your files..."
                className="pl-10 h-12 text-base bg-input border-border focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          {/* Navigation Options */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/" className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                Go to Home
              </Link>
            </Button>

            <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
              <Link href="/" className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4" />
                Browse Files
              </Link>
            </Button>
          </div>

          {/* Additional Help */}
          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground mb-2">Need help finding what you're looking for?</p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <Link href="/" className="text-primary hover:text-primary/80 transition-colors">
                File Browser
              </Link>
              <span className="text-border">•</span>
              <Link href="/support" className="text-primary hover:text-primary/80 transition-colors">
                Support
              </Link>
              <span className="text-border">•</span>
              <Link href="/contact" className="text-primary hover:text-primary/80 transition-colors">
                Contact Us
              </Link>
            </div>
          </div>
        </Card>

        {/* Decorative Elements */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  )
}
