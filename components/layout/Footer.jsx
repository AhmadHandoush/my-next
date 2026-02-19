
export default function Footer() {
    return (
        <footer className="border-t py-8 px-4">
            <div className="container mx-auto text-center text-sm text-muted-foreground">
                <p>&copy; {new Date().getFullYear()} HND. All rights reserved.</p>
            </div>
        </footer>
    )
}