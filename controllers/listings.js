const Listing = require("../models/listing");

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports.index = async (req,res) => {
    const categoryFilter = req.query.category;
    const searchQuery = req.query.search?.trim();
    const query = {};
    if (categoryFilter && Listing.categoryOptions.includes(categoryFilter)) {
        query.category = categoryFilter;
    }
    if (searchQuery) {
        const regex = new RegExp(escapeRegex(searchQuery), "i");
        query.$or = [
            { title: regex },
            { description: regex },
            { location: regex },
            { country: regex },
        ];
    }
    const allListings = await Listing.find(query);
    res.render("listings/index.ejs",{allListings, categoryFilter, searchQuery});        
}

module.exports.show = async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate({"path": "reviews",populate: {path:"author"}}).populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listing});
}

module.exports.createListing = async (req,res) => {
    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);
    newListing.image = {url,filename};
    newListing.owner = req.user._id;
    await newListing.save();
    req.flash("success","Successfully made a new listing!");
    res.redirect("/listings");
}

module.exports.edit = async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    let originalImageurl = listing.image.url;
    originalImageurl = originalImageurl.replace("/uploads/","/uploads/w_250/");
    res.render("listings/edit.ejs",{listing, originalImageurl, categories: Listing.categoryOptions});
}

module.exports.update = async (req,res) => {
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});
    
    if (req.file!=="undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url,filename};
        await listing.save();
    }

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
}

module.exports.delete = async (req,res) => {
    let{id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted successfully!");
    res.redirect("/listings");
}