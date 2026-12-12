import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
    colors: {
        brand: {
            50: "#F0FDFA",
            100: "#CCFBF1",
            200: "#99F6E4",
            300: "#5EEAD4",
            400: "#2DD4BF",
            500: "#0D9488",
            600: "#0F766E",
            700: "#115E59",
            800: "#134E4A",
        },
    },

    fonts: {
        heading: "'Plus Jakarta Sans', sans-serif",
        body: "'Plus Jakarta Sans', sans-serif",
        serif: "'Playfair Display', serif",
    },

    styles: {
        global: {
            "html, body": {
                bg: "#F6FAF9",
                color: "gray.800",
                scrollBehavior: "smooth",
                overflowX: "hidden",
            },
        },
    },

    components: {
        Button: {
            baseStyle: {
                borderRadius: "xl",
                fontWeight: "600",
                transition: "all 0.2s ease",
            },
            variants: {
                primary: {
                    bg: "brand.500",
                    color: "white",
                    boxShadow: "0 6px 18px rgba(13, 148, 136, 0.25)",
                    _hover: {
                        bg: "brand.600",
                        transform: "translateY(-1px)",
                        boxShadow: "0 10px 24px rgba(13, 148, 136, 0.3)",
                        _disabled: {
                            bg: "brand.400",
                            transform: "none",
                        },
                    },
                },
            },
        },

        Input: {
            defaultProps: {
                focusBorderColor: "brand.500",
            },
            baseStyle: {
                field: {
                    borderRadius: "xl",
                    height: "46px",
                },
            },
        },

        Select: {
            defaultProps: {
                focusBorderColor: "brand.500",
            },
            baseStyle: {
                field: {
                    borderRadius: "xl",
                    height: "46px",
                },
            },
        },

        Textarea: {
            defaultProps: {
                focusBorderColor: "brand.500",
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
