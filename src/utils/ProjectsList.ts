import {
    GrandFoodFestShot,
    VhackShot,
    CoffeeWithKahaniShot,
    GigiEnergyShot,
    WolverineCreativeStudioShot,
} from "../assets/Works";

export type ProjectItemType = {
    Name: string;
    ShortDesc: string;
    Desc: string;
    Logo?: ImageMetadata;
    Shot: ImageMetadata;
    Mockup?: ImageMetadata;
    Theme: string;
    Status: string;
    Link: string;
    Source?: string;
    Demo?: {
        email: string;
        password: string;
    };
    Tech: {
        title: string;
        description: string;
        icon: ImageMetadata;
    }[];
    features: {
        title: string;
        description: string;
    }[];
    hideProject: boolean;
    LogoSize: number;
    versions: {
        title: string;
        version: string;
    }[];
};

export const ProjectsList: ProjectItemType[] = [
    {
        Name: "Grand Food Fest",
        ShortDesc:
            "Official event website for Grand Food Fest (Hyderabad Edition) — South India's food and entertainment festival at Gachibowli Stadium.",
        Desc: "Grand Food Fest is the official digital hub for South India's flagship food and entertainment festival at Gachibowli Stadium, Hyderabad. Built with a bold, retro-inspired visual identity, the site showcases festival schedules, activities, stall registrations, and ticket booking flows.",
        Shot: GrandFoodFestShot,
        Theme: "#F97316",
        Status: "completed",
        Link: "https://grandfoodfest.com/",
        Tech: [],
        features: [],
        hideProject: false,
        LogoSize: 55,
        versions: [],
    },
    {
        Name: "VHack 2.0",
        ShortDesc:
            "Hackathon portal for VHack 2.0 presented by Vignan Institute of Technology and Science, featuring live countdowns and participant dashboard login.",
        Desc: "VHack 2.0 is the official event portal for Vignan Institute of Technology and Science's flagship hackathon. It includes a live event countdown, prize pool highlights, club organizer showcases, schedule navigation, and participant dashboard authentication.",
        Shot: VhackShot,
        Theme: "#06B6D4",
        Status: "completed",
        Link: "https://www.vhack.online/",
        Tech: [],
        features: [],
        hideProject: false,
        LogoSize: 55,
        versions: [],
    },
    {
        Name: "Kahani Cafe",
        ShortDesc:
            "Brand website for Kahani Cafe (Coffee With Kahani) in Hyderabad — featuring story-driven dining, menu exploration, and table reservations.",
        Desc: "Kahani Cafe (coffeewithkahani.in) brings the warm identity of Hyderabad's story-themed coffeehouse online. The site highlights the cafe's story, coffee, kitchen and dessert menus, guest reviews, location finder, and online table reservation experience.",
        Shot: CoffeeWithKahaniShot,
        Theme: "#DC2626",
        Status: "completed",
        Link: "https://coffeewithkahani.in/",
        Tech: [],
        features: [],
        hideProject: false,
        LogoSize: 55,
        versions: [],
    },
    {
        Name: "GiGi Energy",
        ShortDesc:
            "E-commerce storefront and brand showcase for GiGi Energy, a zero-sugar, 75mg caffeine functional energy drink in India.",
        Desc: "GiGi Energy is the official online storefront and brand platform for GiGi's sugar-free energy drinks. Designed around vibrant product visuals for Lemon Lime and Pineapple Coconut flavours, it features product benefits, flavour discovery, distributor inquiries, tasting events, and WhatsApp chat integration.",
        Shot: GigiEnergyShot,
        Theme: "#84CC16",
        Status: "completed",
        Link: "https://gigienergy.com/",
        Tech: [],
        features: [],
        hideProject: false,
        LogoSize: 55,
        versions: [],
    },
    {
        Name: "Wolverine Creative Studio",
        ShortDesc:
            "Website for Wolverine Creative Studio in Hyderabad — curating workshops, weddings, corporate events, masterclasses, and community gatherings.",
        Desc: "Wolverine Creative Studio is a Hyderabad-based creative event studio and community space. The website presents its full spectrum of curated experiences—including workshops, weddings, corporate events, masterclasses, cultural celebrations, and member sign-in—with rich illustrative storytelling.",
        Shot: WolverineCreativeStudioShot,
        Theme: "#EAB308",
        Status: "completed",
        Link: "https://www.wolverinecreativestudio.in/",
        Tech: [],
        features: [],
        hideProject: false,
        LogoSize: 55,
        versions: [],
    },
];
