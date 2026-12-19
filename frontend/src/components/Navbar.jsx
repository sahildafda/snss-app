import {
    Box,
    Flex,
    HStack,
    Text,
    Avatar,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    MenuDivider,
    Image,
    Button,
    IconButton,
    Drawer,
    DrawerOverlay,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    DrawerCloseButton,
    VStack,
    useDisclosure,
    Icon,
} from "@chakra-ui/react";
import {
    FiLogOut,
    FiHome,
    FiCalendar,
    FiGrid,
    FiMenu,
    FiChevronRight,
    FiBookOpen,
} from "react-icons/fi";
import { FaWhatsapp, FaPhoneAlt } from "react-icons/fa";
import { useNavigate, Link, useLocation } from "react-router-dom";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../context/LanguageContext";

const Navbar = ({ user }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const { t } = useLanguage();

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    const isActive = (path) => location.pathname === path;

    return (
        <Box
            bg="rgba(255, 255, 255, 0.85)"
            backdropFilter="saturate(180%) blur(16px)"
            px={{ base: 4, md: 10 }}
            py={{ base: 3, md: 3.5 }}
            borderBottom="1px solid"
            borderColor="rgba(13, 148, 136, 0.12)"
            position="sticky"
            top={0}
            zIndex={1000}
            boxShadow="0 4px 24px rgba(15, 23, 42, 0.05)"
        >
            <Flex maxW="7xl" mx="auto" justify="space-between" align="center" gap={2}>
                {/* Logo */}
                <HStack
                    spacing={2.5}
                    as={Link}
                    to="/home"
                    _hover={{ textDecoration: "none" }}
                    minW={0}
                >
                    <Image
                        src="/sarthi-logo-new.jpeg"
                        alt="Sarthi Logo"
                        boxSize={{ base: "36px", md: "44px" }}
                        rounded="xl"
                        objectFit="cover"
                        flexShrink={0}
                    />
                    <Box minW={0}>
                        <Text
                            fontSize={{ base: "xl", md: "22px" }}
                            fontWeight="bold"
                            fontFamily="'Playfair Display', serif"
                            color="brand.700"
                            lineHeight="1.1"
                            noOfLines={1}
                        >
                            {t("brandName")}
                        </Text>
                        <Text
                            fontSize="10px"
                            color="gray.500"
                            fontWeight="500"
                            mt={0.5}
                            display={{ base: "none", sm: "block" }}
                            noOfLines={1}
                        >
                            {t("clientPortal")}
                        </Text>
                    </Box>
                </HStack>

                {/* Desktop Links */}
                <HStack spacing={2} display={{ base: "none", md: "flex" }}>
                    <Button
                        as={Link}
                        to="/home"
                        variant="ghost"
                        size="sm"
                        leftIcon={<FiHome />}
                        color={isActive("/home") ? "brand.600" : "gray.600"}
                        bg={isActive("/home") ? "brand.50" : "transparent"}
                        rounded="full"
                    >
                        {t("home")}
                    </Button>
                    <Button
                        as={Link}
                        to="/user/dashboard"
                        variant="ghost"
                        size="sm"
                        leftIcon={<FiGrid />}
                        color={isActive("/user/dashboard") ? "brand.600" : "gray.600"}
                        bg={isActive("/user/dashboard") ? "brand.50" : "transparent"}
                        rounded="full"
                    >
                        {t("dashboard")}
                    </Button>
                    <Button
                        as={Link}
                        to="/blogs"
                        variant="ghost"
                        size="sm"
                        leftIcon={<FiBookOpen />}
                        color={isActive("/blogs") ? "brand.600" : "gray.600"}
                        bg={isActive("/blogs") ? "brand.50" : "transparent"}
                        rounded="full"
                    >
                        {t("blogsNav")}
                    </Button>
                    <Button
                        as={Link}
                        to="/user/book-slot"
                        size="sm"
                        leftIcon={<FiCalendar />}
                        variant="primary"
                        rounded="full"
                        px={5}
                    >
                        {t("bookSession")}
                    </Button>
                </HStack>

                {/* Right Controls */}
                <HStack spacing={2} flexShrink={0}>
                    <LanguageSwitcher size="xs" />

                    {/* Mobile Quick Book Button (sm+ only to avoid crowding <480px) */}
                    {!isActive("/user/book-slot") && (
                        <Button
                            display={{ base: "none", sm: "inline-flex", md: "none" }}
                            as={Link}
                            to="/user/book-slot"
                            size="xs"
                            variant="primary"
                            rounded="full"
                            px={3.5}
                            h="34px"
                            leftIcon={<FiCalendar />}
                        >
                            {t("bookNow")}
                        </Button>
                    )}

                    {/* Desktop Avatar Menu */}
                    <Box display={{ base: "none", md: "block" }}>
                        <Menu>
                            <MenuButton cursor="pointer">
                                <HStack
                                    spacing={2.5}
                                    bg="gray.50"
                                    py={1.5}
                                    px={2.5}
                                    rounded="full"
                                    border="1px solid"
                                    borderColor="gray.200"
                                    _hover={{ borderColor: "brand.300" }}
                                >
                                    <Avatar
                                        name={user?.name}
                                        size="xs"
                                        bg="brand.500"
                                        color="white"
                                    />
                                    <Text fontSize="sm" fontWeight="600" maxW="130px" noOfLines={1}>
                                        {user?.name}
                                    </Text>
                                </HStack>
                            </MenuButton>

                            <MenuList rounded="xl" shadow="lg" borderColor="gray.100">
                                <Box px={3} py={2}>
                                    <Text fontWeight="600" fontSize="sm">{user?.name}</Text>
                                    <Text fontSize="xs" color="gray.500">{user?.email}</Text>
                                </Box>
                                <MenuDivider />
                                <MenuItem icon={<FiGrid />} onClick={() => navigate("/user/dashboard")}>
                                    {t("dashboard")}
                                </MenuItem>
                                <MenuItem icon={<FiCalendar />} onClick={() => navigate("/user/book-slot")}>
                                    {t("bookSession")}
                                </MenuItem>
                                <MenuDivider />
                                <MenuItem icon={<FiLogOut />} color="red.500" onClick={handleLogout}>
                                    {t("logout")}
                                </MenuItem>
                            </MenuList>
                        </Menu>
                    </Box>

                    {/* Premium Mobile Menu Button */}
                    <IconButton
                        display={{ base: "flex", md: "none" }}
                        icon={<FiMenu size={19} />}
                        aria-label="Open menu"
                        onClick={onOpen}
                        w="38px"
                        h="38px"
                        rounded="xl"
                        bg="brand.50"
                        color="brand.700"
                        border="1px solid"
                        borderColor="teal.200"
                        _hover={{ bg: "teal.100" }}
                        _active={{ transform: "scale(0.95)" }}
                    />
                </HStack>
            </Flex>

            {/* Premium Mobile Drawer */}
            <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="xs">
                <DrawerOverlay bg="blackAlpha.400" backdropFilter="blur(6px)" />
                <DrawerContent borderTopLeftRadius="2xl" borderBottomLeftRadius="2xl" overflow="hidden">
                    <DrawerCloseButton color="white" top={4} right={4} zIndex={2} />
                    <DrawerHeader
                        p={6}
                        bgGradient="linear(to-br, brand.600, brand.800)"
                        color="white"
                    >
                        <HStack spacing={3}>
                            <Avatar
                                name={user?.name}
                                size="md"
                                bg="white"
                                color="brand.700"
                                fontWeight="700"
                            />
                            <Box minW={0}>
                                <Text fontSize="md" fontWeight="700" noOfLines={1}>
                                    {user?.name || "Sarthi Client"}
                                </Text>
                                <Text fontSize="xs" color="teal.100" noOfLines={1}>
                                    {user?.email}
                                </Text>
                            </Box>
                        </HStack>
                    </DrawerHeader>

                    <DrawerBody px={4} py={5} bg="#F8FAFC">
                        <VStack align="stretch" spacing={2.5}>
                            <DrawerLinkCard
                                to="/user/dashboard"
                                icon={FiGrid}
                                title={t("dashboard")}
                                subtitle={t("portalSub")}
                                active={isActive("/user/dashboard")}
                                onClick={onClose}
                            />
                            <DrawerLinkCard
                                to="/user/book-slot"
                                icon={FiCalendar}
                                title={t("bookNewSession")}
                                subtitle={t("trustMeet")}
                                active={isActive("/user/book-slot")}
                                onClick={onClose}
                            />
                            <DrawerLinkCard
                                to="/home"
                                icon={FiHome}
                                title={t("home")}
                                subtitle={t("tagline")}
                                active={isActive("/home")}
                                onClick={onClose}
                            />
                            <DrawerLinkCard
                                to="/blogs"
                                icon={FiBookOpen}
                                title={t("blogsNav")}
                                subtitle={t("blogsHeading")}
                                active={isActive("/blogs")}
                                onClick={onClose}
                            />
                        </VStack>

                        <Button
                            w="full"
                            mt={6}
                            leftIcon={<FiLogOut />}
                            colorScheme="red"
                            variant="outline"
                            bg="white"
                            rounded="xl"
                            onClick={() => {
                                onClose();
                                handleLogout();
                            }}
                        >
                            {t("logout")}
                        </Button>
                    </DrawerBody>

                    <DrawerFooter bg="white" borderTop="1px solid" borderColor="gray.100" p={4}>
                        <HStack w="full" spacing={2.5}>
                            <Button
                                as="a"
                                href="https://wa.me/919898537396"
                                target="_blank"
                                rel="noopener noreferrer"
                                flex="1"
                                size="sm"
                                bg="#25D366"
                                color="white"
                                rounded="xl"
                                leftIcon={<Icon as={FaWhatsapp} />}
                                _hover={{ bg: "#1EBE5D" }}
                            >
                                {t("whatsapp")}
                            </Button>
                            <Button
                                as="a"
                                href="tel:+919898537396"
                                flex="1"
                                size="sm"
                                variant="outline"
                                colorScheme="teal"
                                rounded="xl"
                                leftIcon={<Icon as={FaPhoneAlt} />}
                            >
                                {t("support")}
                            </Button>
                        </HStack>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>
        </Box>
    );
};

const DrawerLinkCard = ({ to, icon, title, subtitle, active, onClick }) => (
    <Flex
        as={Link}
        to={to}
        onClick={onClick}
        align="center"
        justify="space-between"
        p={3}
        bg={active ? "brand.50" : "white"}
        rounded="xl"
        border="1px solid"
        borderColor={active ? "teal.300" : "gray.100"}
        boxShadow="0 1px 4px rgba(15, 23, 42, 0.03)"
        transition="all 0.2s ease"
        _hover={{ borderColor: "teal.200", bg: "teal.50" }}
        _active={{ transform: "scale(0.98)" }}
    >
        <HStack spacing={3}>
            <Flex
                w={9}
                h={9}
                rounded="lg"
                bg={active ? "brand.600" : "brand.50"}
                color={active ? "white" : "brand.600"}
                align="center"
                justify="center"
                flexShrink={0}
            >
                <Icon as={icon} boxSize={4} />
            </Flex>
            <Box minW={0}>
                <Text fontSize="sm" fontWeight="700" color="gray.800" lineHeight="1.2">
                    {title}
                </Text>
                <Text fontSize="11px" color="gray.500" noOfLines={1}>
                    {subtitle}
                </Text>
            </Box>
        </HStack>
        <Icon as={FiChevronRight} color={active ? "brand.600" : "gray.400"} />
    </Flex>
);

export default Navbar;
