import { Box, Flex, Icon, Text, Tooltip } from "@chakra-ui/react";
import { FaWhatsapp } from "react-icons/fa";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const DEFAULT_WHATSAPP = "919898537396";

const WhatsAppFloat = () => {
    const location = useLocation();
    const { t } = useLanguage();
    const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_WHATSAPP);

    useEffect(() => {
        let active = true;
        api.get("/settings/public")
            .then((res) => {
                if (active && res.data?.whatsappNumber) {
                    setWhatsappNumber(res.data.whatsappNumber.replace(/\D/g, ""));
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    if (
        location.pathname.startsWith("/admin") ||
        location.pathname === "/login" ||
        location.pathname === "/register"
    ) {
        return null;
    }

    const message = encodeURIComponent(
        "Hello Sarthi Team, I would like to inquire about a counselling session."
    );
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;

    return (
        <Tooltip label="Chat with Sarthi on WhatsApp" placement="left" hasArrow>
            <Box
                as="a"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                position="fixed"
                bottom={{ base: 5, md: 7 }}
                right={{ base: 4, md: 7 }}
                zIndex={950}
                aria-label="Chat on WhatsApp"
            >
                <Flex
                    align="center"
                    gap={2.5}
                    bg="#25D366"
                    color="white"
                    px={{ base: 3.5, md: 4 }}
                    py={{ base: 3.5, md: 3 }}
                    rounded="full"
                    boxShadow="0 10px 25px rgba(37, 211, 102, 0.38)"
                    transition="all 0.25s ease"
                    _hover={{
                        bg: "#1EBE5D",
                        transform: "translateY(-3px) scale(1.03)",
                        boxShadow: "0 14px 30px rgba(37, 211, 102, 0.48)",
                    }}
                >
                    <Icon as={FaWhatsapp} boxSize={{ base: 6, md: 6 }} />
                    <Text
                        display={{ base: "none", md: "block" }}
                        fontSize="sm"
                        fontWeight="700"
                        letterSpacing="tight"
                    >
                        {t("chatWithUs")}
                    </Text>
                </Flex>
            </Box>
        </Tooltip>
    );
};

export default WhatsAppFloat;
