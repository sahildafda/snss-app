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
    MenuItem,
    Image
} from "@chakra-ui/react";
import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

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
                <HStack spacing={3} as={Link} to="/user/dashboard" _hover={{ textDecoration: "none" }}>
                    <Image src="/sarthi-logo-new.jpeg" width={"50px"} />
                    <Text fontSize="2xl" fontWeight="bold" fontFamily="'Playfair Display', serif" color="teal.500">
                        Sarthi</Text>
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