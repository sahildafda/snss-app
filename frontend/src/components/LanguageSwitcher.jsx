import {
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    Button,
    HStack,
    Text,
    Icon,
} from "@chakra-ui/react";
import { FaGlobe } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";

const LANG_OPTIONS = [
    { code: "en", short: "EN", label: "English" },
    { code: "hi", short: "हिं", label: "हिन्दी (Hindi)" },
    { code: "gu", short: "ગુજ", label: "ગુજરાતી (Gujarati)" },
];

const LanguageSwitcher = ({ size = "sm" }) => {
    const { lang, setLang } = useLanguage();
    const current = LANG_OPTIONS.find((l) => l.code === lang) || LANG_OPTIONS[0];

    return (
        <Menu placement="bottom-end">
            <MenuButton
                as={Button}
                size={size}
                variant="outline"
                colorScheme="teal"
                bg="white"
                rounded="full"
                px={2.5}
                h={{ base: "34px", md: "36px" }}
                minW="auto"
                flexShrink={0}
                leftIcon={<Icon as={FaGlobe} boxSize={3.5} />}
            >
                <Text fontSize="xs" fontWeight="700">
                    {current.short}
                </Text>
            </MenuButton>
            <MenuList rounded="xl" shadow="lg" minW="165px" zIndex={1600}>
                {LANG_OPTIONS.map((opt) => (
                    <MenuItem
                        key={opt.code}
                        onClick={() => setLang(opt.code)}
                        fontWeight={lang === opt.code ? "700" : "500"}
                        bg={lang === opt.code ? "teal.50" : "transparent"}
                        color={lang === opt.code ? "brand.700" : "gray.700"}
                    >
                        <HStack justify="space-between" w="full">
                            <Text fontSize="sm">{opt.label}</Text>
                            {lang === opt.code && (
                                <Text fontSize="xs" color="brand.600">✓</Text>
                            )}
                        </HStack>
                    </MenuItem>
                ))}
            </MenuList>
        </Menu>
    );
};

export default LanguageSwitcher;
