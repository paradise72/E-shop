import { Link } from "react-router-dom";

export const About = () => {
    return (
        <div className="bg-zinc-950 min-h-screen w-full px-6 py-14 md:py-20">
            <article className="max-w-2xl mx-auto">
                <p className="text-sm text-red-600 font-medium">About EasyShop</p>
                <h1 className="mt-3 text-4xl md:text-5xl font-semibold leading-tight text-zinc-900">
                    We wanted buying things online here to be less of a hassle.
                </h1>

                <div className="mt-8 space-y-5 text-zinc-700 text-base md:text-lg leading-relaxed">
                    <p>
                        EasyShop started as a simple idea: put the shops we already buy from on one page,
                        so you can see what's in stock and what it costs before you leave the house.
                    </p>
                    <p>
                        Today you'll find a bit of everything here &mdash; phones and chargers, fresh produce,
                        clothes, things for the house, even cement and building supplies. Every item is
                        listed by a real seller, and prices are always shown in Rwandan francs.
                    </p>
                    <p>
                        If you run a shop and want to sell here, make an account and ask us to switch you
                        to a seller profile. It's free to list.
                    </p>
                </div>

                <div className="mt-10 pt-6 border-t border-zinc-200 flex flex-wrap gap-x-8 gap-y-3 text-sm">
                    <Link to="/products" className="font-medium text-red-600 hover:underline underline-offset-4">
                        Browse the shop &rarr;
                    </Link>
                    <a href="tel:+250791705733" className="text-zinc-600 hover:text-zinc-900">
                        Questions? Call +250 791 705 733
                    </a>
                </div>
            </article>
        </div>
    );
};

export default About;
