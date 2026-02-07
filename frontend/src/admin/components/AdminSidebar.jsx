// admin/components/AdminSidebar.jsx
import {
    Box,
    VStack,
    Text,
    Icon,
    HStack,
    Drawer,
    DrawerBody,
    DrawerOverlay,
    DrawerContent,
    useDisclosure
} from "@chakra-ui/react";
import {
    MdDashboard,
    MdEvent,
    MdPeople,
    MdCalendarMonth,
    MdSettings
} from "react-icons/md";

const menuItems = [
    { label: "Dashboard", icon: MdDashboard },
    { label: "Session Requests", icon: MdEvent },
];

const SidebarContent = () => (
    <VStack align="stretch" spacing={1}>
        {menuItems.map((item, i) => (
            <HStack
                key={i}
                px={4}
                py={3}
                borderRadius="md"
                cursor="pointer"
                _hover={{ bg: "brand.50" }}
            >
                <Icon as={item.icon} boxSize={5} color="brand.600" />
                <Text fontWeight="500">{item.label}</Text>
            </HStack>
        ))}
    </VStack>
);

export const AdminSidebarDesktop = () => (
    <Box
        w="260px"
        bg="white"
        borderRight="1px solid"
        borderColor="gray.100"
        p={4}
        display={{ base: "none", md: "block" }}
    >
        <Text fontWeight="bold" fontSize="lg" mb={6} color="brand.600">
            Consultancy Admin
        </Text>
        <SidebarContent />
    </Box>
);

export const AdminSidebarMobile = ({ isOpen, onClose }) => (
    <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent>
            <DrawerBody p={4}>
                <Text fontWeight="bold" fontSize="lg" mb={6} color="brand.600">
                    Consultancy Admin
                </Text>
                <SidebarContent />
            </DrawerBody>
        </DrawerContent>
    </Drawer>
);