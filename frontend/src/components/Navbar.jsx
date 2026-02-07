// components/Navbar.jsx
import {
    Box,
    Flex,
    HStack,
    Text,
    Avatar,
    Menu,
    MenuButton,
    MenuList,
    MenuItem
} from "@chakra-ui/react";
import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const Navbar = ({ user }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    return (
        <Box
            bg="white"
            px={8}
            py={4}
            borderBottom="1px solid"
            borderColor="gray.100"
        >
            <Flex justify="space-between" align="center">
                {/* Logo */}
                <HStack spacing={8}>
                    <Text fontSize="lg" fontWeight="bold" color="teal.500">
                        🩵 Sarthi
                    </Text>
                </HStack>

                {/* Avatar Menu */}
                <Menu>
                    <MenuButton cursor="pointer">
                        <Avatar name={user.name} size="sm" />
                    </MenuButton>

                    <MenuList>
                        <MenuItem icon={<FiLogOut />} onClick={handleLogout}>
                            Logout
                        </MenuItem>
                    </MenuList>
                </Menu>
            </Flex>
        </Box>
    );
};

export default Navbar;