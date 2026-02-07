import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
    colors: {
        brand: {
            50: "#e6fffa",
            100: "#b2f5ea",
            400: "#2dd4bf",
            500: "#14e3c3",
            600: "#0bbfa5",
            700: "#089f8b",
        },
    },

    fonts: {
        heading: "Inter, sans-serif",
        body: "Inter, sans-serif",
    },

    components: {
        Button: {
            baseStyle: {
                borderRadius: "md",
                fontWeight: "600",
            },
            variants: {
                primary: {
                    bg: "brand.500",
                    color: "white",
                    _hover: { bg: "brand.600" },
                },
            },
        },

        Input: {
            baseStyle: {
                field: {
                    borderRadius: "md",
                    height: "48px",
                },
            },
        },

        Checkbox: {
            baseStyle: {
                control: {
                    borderRadius: "md",
                },
            },
        },
    },
});

export default theme;