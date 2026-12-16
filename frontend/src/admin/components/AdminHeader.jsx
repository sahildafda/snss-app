import {
    Flex,
    Avatar,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    MenuDivider,
    Text,
    HStack,
    Image,
    Button,
    Box,
    Badge,
    IconButton,
    Drawer,
    DrawerOverlay,
    DrawerContent,
    DrawerCloseButton,
    DrawerHeader,
    DrawerBody,
    VStack,
    useDisclosure,
    Icon,
} from "@chakra-ui/react";
import { FiLogOut, FiSettings, FiHome, FiMenu, FiChevronRight } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import { useLanguage } from "../../context/LanguageContext";

const AdminHeader = ({ onOpenSettings }) => {
    const navigate = useNavigate();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const { t } = useLanguage();

    let adminName = "Admin";
    let adminEmail = "admin@sarthi";
    try {
        const stored = JSON.parse(localStorage.getItem("user"));
        if (stored?.name) adminName = stored.name;
        if (stored?.email) adminEmail = stored.email;
    } catch {
        // ignore
    }

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    return (
        <Box
            bg="rgba(255, 255, 255, 0.88)"
            backdropFilter="saturate(180%) blur(16px)"
            px={{ base: 4, md: 8 }}
            py={{ base: 3, md: 3.5 }}
            borderBottom="1px solid"
            borderColor="rgba(13, 148, 136, 0.12)"
            position="sticky"
            top={0}
            zIndex={1000}
            boxShadow="0 4px 24px rgba(15, 23, 42, 0.05)"
        >
            <Flex maxW="7xl" mx="auto" align="center" justify="space-between" gap={2}>
                <HStack
                    spacing={2.5}
                    cursor="pointer"
                    onClick={() => navigate("/admin/dashboard")}
                    minW={0}
                >
                    <Image
                        src="/sarthi-logo-new.jpeg"
                        alt="Sarthi"
                        boxSize={{ base: "36px", md: "44px" }}
                        rounded="xl"
                        objectFit="cover"
                        flexShrink={0}
                    />
                    <Box minW={0}>
                        <HStack spacing={1.5} align="center">
                            <Text
                                fontSize={{ base: "lg", md: "xl" }}
                                fontWeight="700"
                                fontFamily="'Playfair Display', serif"
                                color="brand.700"
                                lineHeight="1.1"
                                noOfLines={1}
                            >
                                {t("brandName")}
                            </Text>
                            <Badge colorScheme="purple" rounded="full" fontSize="9px" px={2} flexShrink={0}>
                                {t("adminBadge")}
                            </Badge>
                        </HStack>
                        <Text
                            fontSize="10px"
                            color="gray.500"
                            fontWeight="500"
                            mt={0.5}
                            display={{ base: "none", sm: "block" }}
                            noOfLines={1}
                        >
                            {t("adminSubtitle")}
                        </Text>
                    </Box>
                </HStack>

                <HStack spacing={2} flexShrink={0}>
                    <LanguageSwitcher size="xs" />

                    {onOpenSettings && (
                        <Button
                            size="sm"
                            variant="outline"
                            colorScheme="teal"
                            rounded="full"
                            leftIcon={<FiSettings />}
                            onClick={onOpenSettings}
                            display={{ base: "none", md: "flex" }}
                        >
                            {t("settings")}
                        </Button>
                    )}

                    {/* Desktop Profile Menu */}
                    <Box display={{ base: "none", md: "block" }}>
                        <Menu>
                            <MenuButton cursor="pointer">
                                <HStack
                                    spacing={2}
                                    bg="gray.50"
                                    py={1.5}
                                    px={3}
                                    rounded="full"
                                    border="1px solid"
                                    borderColor="gray.200"
                                >
                                    <Avatar size="xs" name={adminName} bg="brand.500" color="white" />
                                    <Text fontSize="sm" fontWeight="600">
                                        {adminName}
                                    </Text>
                                </HStack>
                            </MenuButton>

                            <MenuList rounded="xl" shadow="lg">
                                <MenuItem icon={<FiHome />} onClick={() => navigate("/home")}>
                                    {t("viewWebsite")}
                                </MenuItem>
                                {onOpenSettings && (
                                    <MenuItem icon={<FiSettings />} onClick={onOpenSettings}>
                                        {t("platformSettings")}
                                    </MenuItem>
                                )}
                                <MenuDivider />
                                <MenuItem icon={<FiLogOut />} onClick={handleLogout} color="red.500">
                                    {t("logout")}
                                </MenuItem>
                            </MenuList>
                        </Menu>
                    </Box>

                    {/* Mobile Quick Settings & Menu Trigger */}
                    {onOpenSettings && (
                        <IconButton
                            display={{ base: "flex", md: "none" }}
                            icon={<FiSettings size={17} />}
                            aria-label="Platform Settings"
                            onClick={onOpenSettings}
                            w="38px"
                            h="38px"
                            rounded="xl"
                            bg="gray.100"
                            color="gray.700"
                            _hover={{ bg: "gray.200" }}
                        />
                    )}
                    <IconButton
                        display={{ base: "flex", md: "none" }}
                        icon={<FiMenu size={19} />}
                        aria-label="Open admin menu"
                        onClick={onOpen}
                        w="38px"
                        h="38px"
                        rounded="xl"
                        bg="brand.50"
                        color="brand.700"
                        border="1px solid"
                        borderColor="teal.200"
                        _hover={{ bg: "teal.100" }}
                    />
                </HStack>
            </Flex>

            {/* Mobile Admin Drawer */}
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
                            <Avatar name={adminName} size="md" bg="white" color="brand.700" />
                            <Box minW={0}>
                                <Badge colorScheme="purple" mb={1} fontSize="9px">ADMIN PANEL</Badge>
                                <Text fontSize="md" fontWeight="700" noOfLines={1}>
                                    {adminName}
                                </Text>
                                <Text fontSize="xs" color="teal.100" noOfLines={1}>
                                    {adminEmail}
                                </Text>
                            </Box>
                        </HStack>
                    </DrawerHeader>

                    <DrawerBody px={4} py={5} bg="#F8FAFC">
                        <VStack align="stretch" spacing={2.5}>
                            {onOpenSettings && (
                                <Flex
                                    as="button"
                                    onClick={() => {
                                        onClose();
                                        onOpenSettings();
                                    }}
                                    align="center"
                                    justify="space-between"
                                    p={3}
                                    bg="white"
                                    rounded="xl"
                                    border="1px solid"
                                    borderColor="gray.100"
                                >
                                    <HStack spacing={3}>
                                        <Flex w={9} h={9} rounded="lg" bg="brand.50" color="brand.600" align="center" justify="center">
                                            <Icon as={FiSettings} />
                                        </Flex>
                                        <Box textAlign="left">
                                            <Text fontSize="sm" fontWeight="700">Platform Settings</Text>
                                            <Text fontSize="11px" color="gray.500">Fee, free slots & Calendly URL</Text>
                                        </Box>
                                    </HStack>
                                    <Icon as={FiChevronRight} color="gray.400" />
                                </Flex>
                            )}

                            <Flex
                                as="button"
                                onClick={() => {
                                    onClose();
                                    navigate("/home");
                                }}
                                align="center"
                                justify="space-between"
                                p={3}
                                bg="white"
                                rounded="xl"
                                border="1px solid"
                                borderColor="gray.100"
                            >
                                <HStack spacing={3}>
                                    <Flex w={9} h={9} rounded="lg" bg="brand.50" color="brand.600" align="center" justify="center">
                                        <Icon as={FiHome} />
                                    </Flex>
                                    <Box textAlign="left">
                                        <Text fontSize="sm" fontWeight="700">View Public Website</Text>
                                        <Text fontSize="11px" color="gray.500">Open Sarthi landing page</Text>
                                    </Box>
                                </HStack>
                                <Icon as={FiChevronRight} color="gray.400" />
                            </Flex>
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
                            Logout
                        </Button>
                    </DrawerBody>
                </DrawerContent>
            </Drawer>
        </Box>
    );
};

export default AdminHeader;
