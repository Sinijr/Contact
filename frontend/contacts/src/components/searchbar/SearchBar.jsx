import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SearchBar.css';

export function SearchBar() {
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    const navigate = useNavigate();
    const wrapperRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        let isStale = false;

        if (!query.trim()) return;

        const delayDebounceFn = setTimeout(async () => {
            setIsSearching(true);
            try {
                const response = await axios.get('/api/contacts/search/', {
                    params: { q: query }
                });

                if (!isStale) {
                    setResults(response.data);
                    setIsOpen(true);
                }
            } catch (error) {
                console.error("Search request failed:", error);
            } finally {
                if (!isStale) setIsSearching(false);
            }
        }, 300);

        return () => {
            isStale = true;
            clearTimeout(delayDebounceFn);
        };
    }, [query]);

    const handleInputChange = (e) => {
        const value = e.target.value;
        setQuery(value);

        if (!value.trim()) {
            setResults([]);
            setIsOpen(false);
        }
    };

    const handleResultClick = (contactId) => {
        setIsOpen(false);
        setQuery('');
        navigate(`/contacts/${contactId}`);
    };

    return (
        <div className="search-bar-wrapper" ref={wrapperRef}>
            <div className="search-input-container">
                <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search by name, email, or phone..."
                    value={query}
                    onChange={handleInputChange}
                    onFocus={() => { if (query.trim()) setIsOpen(true); }}
                />
                {isSearching && <span className="search-spinner"></span>}
            </div>

            {/* --- Floating Dropdown Results --- */}
            {isOpen && (
                <div className="search-dropdown">
                    {results.length > 0 ? (
                        results.map((contact) => (
                            <div
                                key={contact.id}
                                className="search-result-item"
                                onClick={() => handleResultClick(contact.id)}
                            >
                                <div className="search-result-name">
                                    {contact.first_name} {contact.last_name}
                                </div>
                                <div className="search-result-details">
                                    {contact.email && <span>{contact.email}</span>}
                                    {contact.email && contact.phone && <span className="separator">•</span>}
                                    {contact.phone && <span>{contact.phone}</span>}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="search-result-empty">
                            No contacts found matching "{query}"
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}