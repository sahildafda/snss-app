// components/UserNavbar.jsx
import {
    Box,
    Flex,
    Text,
    Avatar,
    Menu,
    MenuButton,
    MenuList,
    MenuItem
} from "@chakra-ui/react";
import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const UserNavbar = ({ user }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    return (
        <Box bg="white" px={6} py={4} shadow="sm">
            <Flex align="center" justify="space-between">
                <Text fontSize="xl" fontWeight="bold" color="blue.600">
                    Sarthi
                </Text>

                <Menu>
                    <MenuButton>
                        <Avatar
                            name={user.name}
                            size="sm"
                            bg="blue.500"
                            color="white"
                            cursor="pointer"
                        />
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

export default UserNavbar;